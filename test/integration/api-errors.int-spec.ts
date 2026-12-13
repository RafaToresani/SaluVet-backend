import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';

describe('API errors (integration)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  function login(body: object) {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Accept-Language', 'es')
      .send(body);
  }

  it('responds a business error with its code', async () => {
    const res = await login({
      email: TEST_SUPERADMIN.email,
      password: 'wrong-password',
    }).expect(401);

    expect(res.body).toMatchObject({
      success: false,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid credentials',
    });
  });

  it('responds a validation error with one element per field', async () => {
    const res = await login({ ...TEST_SUPERADMIN, extra: true }).expect(400);

    expect(res.body).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      errors: [{ field: 'extra', code: 'UNKNOWN_FIELD' }],
    });
  });

  it('responds a generic code when the token is missing', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/users')
      .expect(401);

    expect(res.body).toMatchObject({ code: 'UNAUTHORIZED' });
  });
});
