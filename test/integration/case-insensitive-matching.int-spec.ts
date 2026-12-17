import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { EUserRole } from '../../generated/prisma';

interface LoginBody {
  data: { accessToken: string };
}

interface OwnerSearchBody {
  data: { data: { name: string }[] };
}

const NEW_USER = {
  name: 'Vet',
  email: 'Vet@SaluVet.test',
  password: 'vet-password-123',
  role: EUserRole.VETERINARIO,
};

describe('Case-insensitive matching (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let superadminToken: string;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(app);
    const res = await http()
      .post('/api/v1/auth/login')
      .send(TEST_SUPERADMIN)
      .expect(201);
    superadminToken = (res.body as LoginBody).data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('finds an owner whatever the capitalization of the search term', async () => {
    await prisma.owner.create({
      data: {
        name: 'Rafael',
        lastname: 'Pérez',
        dni: '30111222',
        phone: '1155550000',
        address: 'Calle Falsa 123',
      },
    });

    const res = await http()
      .get('/api/v1/owners/search')
      .query({ searchTerm: 'RAFA' })
      .set('Authorization', `Bearer ${superadminToken}`)
      .expect(200);

    const names = (res.body as OwnerSearchBody).data.data.map((o) => o.name);
    expect(names).toEqual(['Rafael']);
  });

  it('stores the email in lowercase and lets the user log in with another capitalization', async () => {
    await http()
      .post('/api/v1/users/superadmin/register')
      .set('Authorization', `Bearer ${superadminToken}`)
      .send(NEW_USER)
      .expect(201);

    const stored = await prisma.user.findUnique({
      where: { email: 'vet@saluvet.test' },
    });
    expect(stored).not.toBeNull();

    await http()
      .post('/api/v1/auth/login')
      .send({ email: 'VET@saluvet.test', password: NEW_USER.password })
      .expect(201);
  });

  it('rejects registering the same email with another capitalization', async () => {
    await http()
      .post('/api/v1/users/superadmin/register')
      .set('Authorization', `Bearer ${superadminToken}`)
      .send(NEW_USER)
      .expect(201);

    await http()
      .post('/api/v1/users/superadmin/register')
      .set('Authorization', `Bearer ${superadminToken}`)
      .send({ ...NEW_USER, email: 'vet@saluvet.test' })
      .expect(409);
  });
});
