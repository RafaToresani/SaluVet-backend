import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';

interface LoginBody {
  success: boolean;
  data: { accessToken?: string; refreshToken?: string } | null;
}

describe('POST /api/v1/auth/login (integration)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns an accessToken and a refreshToken for the seeded superadmin', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(TEST_SUPERADMIN)
      .expect(201);

    const body = res.body as LoginBody;
    expect(body.success).toBe(true);
    expect(body.data?.accessToken).toEqual(expect.any(String));
    expect(body.data?.refreshToken).toEqual(expect.any(String));
  });

  it('rejects a wrong password without returning a token', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: TEST_SUPERADMIN.email, password: 'incorrecta' });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(JSON.stringify(res.body)).not.toContain('accessToken');
    expect(JSON.stringify(res.body)).not.toContain('refreshToken');
  });

  it('rejects properties that are not allowed (validation is configured)', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ ...TEST_SUPERADMIN, extra: true })
      .expect(400);
  });
});
