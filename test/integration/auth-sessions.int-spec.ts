import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import * as request from 'supertest';
import * as bcrypt from 'bcrypt';
import { createTestApp, resetDatabase } from './helpers/test-app';
import { TEST_SUPERADMIN } from './test-env';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { EUserRole } from '../../generated/prisma';

interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

interface SessionBody {
  success: boolean;
  data: SessionTokens;
}

const VET = {
  email: 'vet@saluvet.test',
  password: 'vet-password-123',
};

function decodeRole(accessToken: string): string {
  const payload = JSON.parse(
    Buffer.from(accessToken.split('.')[1], 'base64url').toString(),
  ) as { role: string };
  return payload.role;
}

describe('Auth sessions (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let vetId: string;

  const http = () => request(app.getHttpServer());

  async function login(credentials: {
    email: string;
    password: string;
  }): Promise<SessionTokens> {
    const res = await http()
      .post('/api/v1/auth/login')
      .send(credentials)
      .expect(201);
    return (res.body as SessionBody).data;
  }

  const refresh = (refreshToken: string) =>
    http().post('/api/v1/auth/refresh').send({ refreshToken });

  const logout = (refreshToken: string) =>
    http().post('/api/v1/auth/logout').send({ refreshToken });

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(app);
    const vet = await prisma.user.create({
      data: {
        name: 'Vet',
        email: VET.email,
        password: await bcrypt.hash(VET.password, 10),
        role: EUserRole.VETERINARIO,
      },
    });
    vetId = vet.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('rotates the pair of tokens and keeps only a hash in the database', async () => {
      const first = await login(VET);

      const res = await refresh(first.refreshToken).expect(200);
      const second = (res.body as SessionBody).data;

      expect(second.accessToken).toEqual(expect.any(String));
      expect(second.refreshToken).not.toBe(first.refreshToken);
      const stored = await prisma.refreshToken.findMany({
        where: { userId: vetId },
      });
      expect(stored).toHaveLength(2);
      expect(stored.map((row) => row.tokenHash)).not.toContain(
        first.refreshToken,
      );
      expect(stored.filter((row) => row.usedAt !== null)).toHaveLength(1);
      expect(new Set(stored.map((row) => row.familyId)).size).toBe(1);
    });

    it('revokes the whole session when a used refresh token is presented again', async () => {
      const first = await login(VET);
      const second = (
        (await refresh(first.refreshToken).expect(200)).body as SessionBody
      ).data;

      await refresh(first.refreshToken).expect(401);

      await refresh(second.refreshToken).expect(401);
    });

    it('rejects a refresh token that does not exist', async () => {
      await refresh('not-a-real-token').expect(401);
    });

    it('rejects an expired refresh token', async () => {
      const tokens = await login(VET);
      await prisma.refreshToken.updateMany({
        where: { userId: vetId },
        data: { expiresAt: new Date(Date.now() - 1000) },
      });

      await refresh(tokens.refreshToken).expect(401);
    });

    it('rejects a body without refreshToken', async () => {
      await http().post('/api/v1/auth/refresh').send({}).expect(400);
    });

    it('puts the current role of the user in the new access token', async () => {
      const tokens = await login(VET);
      expect(decodeRole(tokens.accessToken)).toBe(EUserRole.VETERINARIO);
      await prisma.user.update({
        where: { id: vetId },
        data: { role: EUserRole.RECEPCIONISTA },
      });

      const res = await refresh(tokens.refreshToken).expect(200);

      expect(decodeRole((res.body as SessionBody).data.accessToken)).toBe(
        EUserRole.RECEPCIONISTA,
      );
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('revokes the refresh token so it no longer renews the session', async () => {
      const tokens = await login(VET);

      await logout(tokens.refreshToken).expect(200);

      await refresh(tokens.refreshToken).expect(401);
    });

    it('answers the same for a token that is unknown or already revoked', async () => {
      const tokens = await login(VET);
      await logout(tokens.refreshToken).expect(200);

      await logout(tokens.refreshToken).expect(200);
      await logout('not-a-real-token').expect(200);
    });
  });

  describe('deactivating a user', () => {
    async function deactivateVet(): Promise<void> {
      const admin = await login(TEST_SUPERADMIN);
      await http()
        .patch(`/api/v1/users/superadmin/toggle-active/${vetId}`)
        .set('Authorization', `Bearer ${admin.accessToken}`)
        .expect(200);
    }

    it('revokes every refresh token of the user and blocks renewing', async () => {
      const sessionA = await login(VET);
      const sessionB = await login(VET);

      await deactivateVet();

      await refresh(sessionA.refreshToken).expect(401);
      await refresh(sessionB.refreshToken).expect(401);
      const live = await prisma.refreshToken.count({
        where: { userId: vetId, revokedAt: null },
      });
      expect(live).toBe(0);
    });

    it('does not bring old sessions back when the user is reactivated', async () => {
      const tokens = await login(VET);
      await deactivateVet();
      await deactivateVet();

      await refresh(tokens.refreshToken).expect(401);
      await login(VET);
    });
  });
});
