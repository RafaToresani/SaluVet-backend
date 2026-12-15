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
    SELECT table_name AS name FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name <> '_prisma_migrations'`;

  await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');
    for (const { name } of tables) {
      await tx.$executeRawUnsafe(`TRUNCATE TABLE \`${name}\``);
    }
    await tx.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');
  });

  await app.get(AppModule).onApplicationBootstrap();
}
