import { HttpStatus, INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { TEST_SUPERADMIN } from './test-env';

const LOGIN_PATH = '/api/v1/auth/login';
const PROTECTED_PATH = '/api/v1/owners/search';
const ALLOWED_ORIGIN = 'http://localhost:5173';
const OTHER_ORIGIN = 'http://evil.example.com';
const GLOBAL_LIMIT = 6;
const AUTH_LIMIT = 2;
const WRONG_CREDENTIALS = {
  email: TEST_SUPERADMIN.email,
  password: 'incorrecta',
};

interface ErrorBody {
  success: boolean;
  code: string;
  statusCode: number;
}

async function createAppWithEnv(
  env: Record<string, string>,
): Promise<INestApplication<App>> {
  Object.assign(process.env, env);
  jest.resetModules();
  const { createTestApp } = await import('./helpers/test-app');
  return createTestApp();
}

function expectRateLimited(res: request.Response): void {
  const body = res.body as ErrorBody;
  expect(res.status).toBe(HttpStatus.TOO_MANY_REQUESTS);
  expect(body.success).toBe(false);
  expect(body.code).toBe('RATE_LIMIT_EXCEEDED');
  expect(body.statusCode).toBe(HttpStatus.TOO_MANY_REQUESTS);
  expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
}

describe('HTTP security (integration)', () => {
  const originalEnv = { ...process.env };

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('with rate limits and allowed origins', () => {
    let app: INestApplication<App>;

    beforeEach(async () => {
      app = await createAppWithEnv({
        RATE_LIMIT_TTL_SECONDS: '60',
        RATE_LIMIT_MAX: String(GLOBAL_LIMIT),
        AUTH_RATE_LIMIT_MAX: String(AUTH_LIMIT),
        CORS_ORIGINS: `${ALLOWED_ORIGIN}, https://app.saluvet.com`,
      });
    });

    afterEach(async () => {
      await app.close();
    });

    it('rejects requests over the global limit with 429', async () => {
      const server = app.getHttpServer();
      for (let i = 0; i < GLOBAL_LIMIT; i++) {
        await request(server)
          .get(PROTECTED_PATH)
          .expect(HttpStatus.UNAUTHORIZED);
      }

      expectRateLimited(await request(server).get(PROTECTED_PATH));
    });

    it('rejects login attempts over the auth limit, even with valid credentials', async () => {
      const server = app.getHttpServer();
      for (let i = 0; i < AUTH_LIMIT; i++) {
        await request(server)
          .post(LOGIN_PATH)
          .send(WRONG_CREDENTIALS)
          .expect(HttpStatus.UNAUTHORIZED);
      }

      expectRateLimited(
        await request(server).post(LOGIN_PATH).send(TEST_SUPERADMIN),
      );
    });

    it('keeps serving other routes after the auth limit is reached', async () => {
      const server = app.getHttpServer();
      for (let i = 0; i <= AUTH_LIMIT; i++) {
        await request(server).post(LOGIN_PATH).send(WRONG_CREDENTIALS);
      }

      await request(server).get(PROTECTED_PATH).expect(HttpStatus.UNAUTHORIZED);
    });

    it.each([
      ['a successful response', LOGIN_PATH, HttpStatus.CREATED],
      ['an unknown route', '/api/v1/unknown', HttpStatus.NOT_FOUND],
    ])('sends security headers on %s', async (_case, path, status) => {
      const res = await request(app.getHttpServer())
        .post(path)
        .send(TEST_SUPERADMIN)
        .expect(status);

      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBeDefined();
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('allows a configured origin and exposes the request id and Retry-After', async () => {
      const res = await request(app.getHttpServer())
        .get(PROTECTED_PATH)
        .set('Origin', ALLOWED_ORIGIN);

      expect(res.headers['access-control-allow-origin']).toBe(ALLOWED_ORIGIN);
      expect(res.headers['access-control-expose-headers']).toBe(
        'X-Request-Id,Retry-After',
      );
    });

    it('authorizes the Authorization header in a preflight from a configured origin', async () => {
      const res = await request(app.getHttpServer())
        .options(PROTECTED_PATH)
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'authorization');

      expect(res.status).toBe(HttpStatus.NO_CONTENT);
      expect(res.headers['access-control-allow-origin']).toBe(ALLOWED_ORIGIN);
      expect(res.headers['access-control-allow-headers']).toContain(
        'authorization',
      );
    });

    it('does not allow an origin that is not configured', async () => {
      const res = await request(app.getHttpServer())
        .get(PROTECTED_PATH)
        .set('Origin', OTHER_ORIGIN);

      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });
  });

  describe('without configured origins', () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
      app = await createAppWithEnv({ CORS_ORIGINS: '' });
    });

    afterAll(async () => {
      await app.close();
    });

    it('does not allow any external origin', async () => {
      const res = await request(app.getHttpServer())
        .get(PROTECTED_PATH)
        .set('Origin', ALLOWED_ORIGIN);

      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });
  });
});
