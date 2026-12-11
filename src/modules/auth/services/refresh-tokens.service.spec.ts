import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { RefreshTokensService } from './refresh-tokens.service';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { prismaMock } from '../../../../test/mocks/prisma.mock';
import { userVeterinarioMock } from '../../../../test/mocks/users/users.mock';
import { INVALID_REFRESH_TOKEN_MESSAGE } from '../constants/refresh-token.constants';

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');

const firstArg = <T>(fn: jest.Mock): T => (fn.mock.calls as [T][])[0][0];

describe('RefreshTokensService', () => {
  let service: RefreshTokensService;
  const configMock = { getOrThrow: jest.fn() };
  const familyId = 'family-1';

  const storedToken = (overrides: Record<string, unknown> = {}) => ({
    id: 'rt-1',
    userId: userVeterinarioMock.id,
    tokenHash: 'hash',
    familyId,
    expiresAt: new Date(Date.now() + 1000),
    usedAt: null,
    revokedAt: null,
    createdAt: new Date(),
    user: userVeterinarioMock,
    ...overrides,
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    configMock.getOrThrow.mockReturnValue(7);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokensService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: ConfigService, useValue: configMock },
      ],
    }).compile();

    service = module.get<RefreshTokensService>(RefreshTokensService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('issue', () => {
    it('should store only the hash of the token it returns', async () => {
      prismaMock.refreshToken.create.mockResolvedValue({});

      const token = await service.issue(userVeterinarioMock.id);

      const { data } = firstArg<{
        data: { tokenHash: string; userId: string };
      }>(prismaMock.refreshToken.create);
      expect(data.userId).toBe(userVeterinarioMock.id);
      expect(data.tokenHash).toBe(sha256(token));
      expect(data.tokenHash).not.toBe(token);
      expect(JSON.stringify(data)).not.toContain(token);
    });

    it('should generate a different token on every call', async () => {
      prismaMock.refreshToken.create.mockResolvedValue({});

      const first = await service.issue(userVeterinarioMock.id);
      const second = await service.issue(userVeterinarioMock.id);

      expect(first).not.toBe(second);
    });

    it('should expire after the configured number of days', async () => {
      prismaMock.refreshToken.create.mockResolvedValue({});
      configMock.getOrThrow.mockReturnValue(3);
      const before = Date.now();

      await service.issue(userVeterinarioMock.id);

      const { data } = firstArg<{
        data: { expiresAt: Date };
      }>(prismaMock.refreshToken.create);
      const threeDays = 3 * 24 * 60 * 60 * 1000;
      expect(data.expiresAt.getTime()).toBeGreaterThanOrEqual(
        before + threeDays,
      );
      expect(data.expiresAt.getTime()).toBeLessThanOrEqual(
        Date.now() + threeDays,
      );
    });

    it('should start a new family when none is given and reuse the given one', async () => {
      prismaMock.refreshToken.create.mockResolvedValue({});

      await service.issue(userVeterinarioMock.id);
      await service.issue(userVeterinarioMock.id, familyId);

      const calls = prismaMock.refreshToken.create.mock.calls as [
        { data: { familyId: string } },
      ][];
      expect(calls[0][0].data.familyId).toEqual(expect.any(String));
      expect(calls[0][0].data.familyId).not.toBe(familyId);
      expect(calls[1][0].data.familyId).toBe(familyId);
    });
  });

  describe('rotate', () => {
    it('should claim the token and issue a new one in the same family', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 1 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(storedToken());
      prismaMock.refreshToken.create.mockResolvedValue({});

      const result = await service.rotate('presented-token');

      const claim = firstArg<{
        where: Record<string, unknown>;
        data: { usedAt: Date };
      }>(prismaMock.refreshToken.updateMany);
      expect(claim.where).toMatchObject({
        tokenHash: sha256('presented-token'),
        usedAt: null,
        revokedAt: null,
      });
      expect(claim.data.usedAt).toBeInstanceOf(Date);
      const created = firstArg<{
        data: { familyId: string; userId: string };
      }>(prismaMock.refreshToken.create);
      expect(created.data.familyId).toBe(familyId);
      expect(created.data.userId).toBe(userVeterinarioMock.id);
      expect(result.refreshToken).toEqual(expect.any(String));
      expect(result.refreshToken).not.toBe('presented-token');
      expect(result.user).toBe(userVeterinarioMock);
    });

    it('should reject an expired or revoked token without revoking the family', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 0 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(storedToken());

      await expect(service.rotate('presented-token')).rejects.toThrow(
        new UnauthorizedException(INVALID_REFRESH_TOKEN_MESSAGE),
      );

      expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });

    it('should reject an unknown token', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 0 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(null);

      await expect(service.rotate('unknown')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });

    it('should revoke the whole family when a used token is presented again', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 0 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(
        storedToken({ usedAt: new Date() }),
      );

      await expect(service.rotate('presented-token')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(prismaMock.refreshToken.updateMany).toHaveBeenLastCalledWith({
        where: { familyId, revokedAt: null },
        data: { revokedAt: expect.any(Date) as Date },
      });
      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });

    it('should reject the loser of a concurrent rotation without issuing a token', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 0 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(
        storedToken({ usedAt: new Date() }),
      );

      await expect(service.rotate('presented-token')).rejects.toThrow(
        UnauthorizedException,
      );

      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });

    it('should revoke the family and reject when the user is inactive', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 1 });
      prismaMock.refreshToken.findUnique.mockResolvedValue(
        storedToken({ user: { ...userVeterinarioMock, isActive: false } }),
      );

      await expect(service.rotate('presented-token')).rejects.toThrow(
        new UnauthorizedException(INVALID_REFRESH_TOKEN_MESSAGE),
      );

      expect(prismaMock.refreshToken.updateMany).toHaveBeenLastCalledWith({
        where: { familyId, revokedAt: null },
        data: { revokedAt: expect.any(Date) as Date },
      });
      expect(prismaMock.refreshToken.create).not.toHaveBeenCalled();
    });
  });

  describe('revoke', () => {
    it('should revoke the token by its hash', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 1 });

      await service.revoke('presented-token');

      expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { tokenHash: sha256('presented-token'), revokedAt: null },
        data: { revokedAt: expect.any(Date) as Date },
      });
    });

    it('should not fail when the token does not exist', async () => {
      prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.revoke('unknown')).resolves.toBeUndefined();
    });
  });
});
