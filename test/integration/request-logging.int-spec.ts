import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { App } from 'supertest/types';
import { levels } from 'pino';
import * as request from 'supertest';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';
import { AuthService } from '../../src/modules/auth/services/auth.service';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { EUserRole, Prisma } from '../../generated/prisma';

interface LogEntry {
  level: number;
  msg: string;
  reqId?: string;
  req?: { method: string; url: string };
  res?: { statusCode: number };
  err?: { type: string; message?: string; stack?: string };
  responseTime?: number;
}

describe('Request logging (integration)', () => {
  let app: INestApplication<App>;
  const lines: string[] = [];

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp({ write: (line: string) => lines.push(line) });
    await resetDatabase(app);
  });

  beforeEach(() => {
    lines.length = 0;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  async function requestEntry(response: request.Response): Promise<LogEntry> {
    await new Promise((resolve) => setImmediate(resolve));
    const entries = lines
      .map((line) => JSON.parse(line) as LogEntry)
      .filter((entry) => entry.res);

    expect(entries).toHaveLength(1);
    expect(entries[0].reqId).toBe(response.headers['x-request-id']);
    expect(entries[0].res).toEqual({ statusCode: response.status });
    return entries[0];
  }

  function login(body: object) {
    return http().post('/api/v1/auth/login').send(body);
  }

  it('logs a successful request as info', async () => {
    const res = await login(TEST_SUPERADMIN).expect(201);

    const entry = await requestEntry(res);

    expect(entry.level).toBe(levels.values.info);
    expect(entry.req).toMatchObject({
      method: 'POST',
      url: '/api/v1/auth/login',
    });
    expect(entry.responseTime).toEqual(expect.any(Number));
  });

  it('logs a failed POST with its real status and no stack', async () => {
    const res = await login({ ...TEST_SUPERADMIN, extra: true }).expect(400);

    const entry = await requestEntry(res);

    expect(entry.level).toBe(levels.values.warn);
    expect(entry.err).toBeUndefined();
  });

  it('logs a request rejected for lack of a token', async () => {
    const res = await http().get('/api/v1/users').expect(401);

    expect((await requestEntry(res)).level).toBe(levels.values.warn);
  });

  it('logs a request rejected by the roles guard', async () => {
    const token = app.get(JwtService, { strict: false }).sign({
      sub: 'vet',
      email: 'vet@saluvet.test',
      role: EUserRole.VETERINARIO,
    });

    const res = await http()
      .get('/api/v1/owners/search')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await requestEntry(res);
    expect(lines.join('')).not.toContain(token);
  });

  it.each(['/api/v1/unknown', '/unknown'])(
    'logs the unknown route %s',
    async (path) => {
      const res = await http().get(path).expect(404);

      await requestEntry(res);
    },
  );

  it('logs a request with a malformed body', async () => {
    const res = await http()
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"password":"secret-value"')
      .expect(400);

    await requestEntry(res);
    expect(lines.join('')).not.toContain('secret-value');
  });

  it('ignores the request id sent by the client', async () => {
    const res = await http()
      .get('/api/v1/users')
      .set('X-Request-Id', 'client-id')
      .expect(401);

    expect(res.headers['x-request-id']).not.toBe('client-id');
    await requestEntry(res);
  });

  it('leaves the query string and the credentials out', async () => {
    const res = await http()
      .get('/api/v1/owners/search?searchTerm=30111222')
      .set('Authorization', 'Bearer secret-token')
      .expect(401);

    const entry = await requestEntry(res);

    expect(entry.req?.url).toBe('/api/v1/owners/search');
    expect(lines.join('')).not.toContain('30111222');
    expect(lines.join('')).not.toContain('secret-token');
  });

  it('logs a failed Prisma query with its stack and without its data', async () => {
    const prisma = app.get(PrismaService);
    jest
      .spyOn(app.get(AuthService, { strict: false }), 'login')
      .mockImplementation(async () => {
        await prisma.user.findMany({
          where: { secretField: 'secret-value' } as Prisma.UserWhereInput,
        });
        throw new Error('unreachable');
      });

    const res = await login(TEST_SUPERADMIN).expect(500);

    const entry = await requestEntry(res);

    expect(entry.level).toBe(levels.values.error);
    expect(entry.err?.type).toBe('PrismaClientValidationError');
    expect(entry.err?.stack).toContain('at ');
    expect(lines.join('')).not.toContain('secret-value');
    expect(lines.join('')).not.toContain(TEST_SUPERADMIN.password);
  });
});
