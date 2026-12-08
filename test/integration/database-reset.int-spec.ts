import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';

describe('Database reset (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('removes data created by a previous test and keeps the seeded data', async () => {
    await prisma.owner.create({
      data: {
        name: 'Ana',
        lastname: 'Pérez',
        dni: '30111222',
        phone: '1155550000',
        address: 'Calle Falsa 123',
      },
    });
    expect(await prisma.owner.count()).toBe(1);

    await resetDatabase(app);

    expect(await prisma.owner.count()).toBe(0);
    const superAdmin = await prisma.user.findUnique({
      where: { email: TEST_SUPERADMIN.email },
    });
    expect(superAdmin).not.toBeNull();
    expect(await prisma.clinicalService.count()).toBeGreaterThan(0);
  });
});
