import { INestApplication, Type } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModulesContainer } from '@nestjs/core';
import { App } from 'supertest/types';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { createTestApp } from './helpers/test-app';

function collectInstances(
  app: INestApplication<App>,
  token: Type<unknown>,
): Set<unknown> {
  const instances = new Set<unknown>();
  for (const moduleRef of app.get(ModulesContainer).values()) {
    const wrapper = moduleRef.providers.get(token);
    if (wrapper) instances.add(wrapper.instance);
  }
  return instances;
}

describe('Global providers (integration)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each<[string, Type<unknown>]>([
    ['PrismaService', PrismaService],
    ['ConfigService', ConfigService],
  ])('creates a single %s shared by every module', (_name, token) => {
    const instances = collectInstances(app, token);

    expect(instances.size).toBe(1);
    expect(instances.has(app.get(token))).toBe(true);
  });
});
