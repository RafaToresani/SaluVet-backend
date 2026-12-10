import { INestApplication } from '@nestjs/common';
import { ModulesContainer } from '@nestjs/core';
import { App } from 'supertest/types';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { createTestApp } from './helpers/test-app';

describe('PrismaService instance (integration)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates a single PrismaService shared by every module', () => {
    const instances = new Set<unknown>();
    for (const moduleRef of app.get(ModulesContainer).values()) {
      const wrapper = moduleRef.providers.get(PrismaService);
      if (wrapper) instances.add(wrapper.instance);
    }

    expect(instances.size).toBe(1);
    expect(instances.has(app.get(PrismaService))).toBe(true);
  });
});
