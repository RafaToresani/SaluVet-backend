import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { Test } from '@nestjs/testing';
import { DestinationStream } from 'pino';
import { LOG_DESTINATION } from '../../../src/config/constants/logger.constants';
import { AppModule } from '../../../src/app.module';
import { PrismaService } from '../../../src/config/prisma/prisma.service';
import { configureApp } from '../../../src/config/configure-app';

export async function createTestApp(
  logDestination?: DestinationStream,
): Promise<INestApplication<App>> {
  const builder = Test.createTestingModule({ imports: [AppModule] });
  if (logDestination) {
    builder.overrideProvider(LOG_DESTINATION).useValue(logDestination);
  }
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export async function resetDatabase(app: INestApplication<App>): Promise<void> {
  const prisma = app.get(PrismaService);
  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT tablename AS name FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;

  if (tables.length > 0) {
    const names = tables.map(({ name }) => `"${name}"`).join(', ');
    await prisma.$executeRawUnsafe(
      `TRUNCATE TABLE ${names} RESTART IDENTITY CASCADE`,
    );
  }

  await app.get(AppModule).onApplicationBootstrap();
}
