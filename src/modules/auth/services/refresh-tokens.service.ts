import { AppException } from '../../../common/errors/app.exception';
import { AuthErrors } from '../errors/auth.errors';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { PrismaService } from '../../../config/prisma/prisma.service';
import {
  MS_PER_DAY,
  REFRESH_TOKEN_BYTES,
} from '../constants/refresh-token.constants';
import { RefreshSession } from '../types/refresh-session';

@Injectable()
export class RefreshTokensService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async issue(
    userId: string,
    familyId: string = randomUUID(),
  ): Promise<string> {
    const token = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
    const expiresInDays = this.configService.getOrThrow<number>(
      'jwt.refreshExpiresInDays',
    );
    await this.prisma.refreshToken.create({
      data: {
        userId,
        familyId,
        tokenHash: this.hash(token),
        expiresAt: new Date(Date.now() + expiresInDays * MS_PER_DAY),
      },
    });
    return token;
  }

  async rotate(token: string): Promise<RefreshSession> {
    const tokenHash = this.hash(token);
    const now = new Date();

    const claimed = await this.prisma.refreshToken.updateMany({
      where: {
        tokenHash,
        usedAt: null,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });

    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (claimed.count === 0) {
      if (stored?.usedAt) await this.revokeFamily(stored.familyId, now);
      throw new AppException(AuthErrors.INVALID_REFRESH_TOKEN);
    }

    if (!stored || !stored.user.isActive) {
      if (stored) await this.revokeFamily(stored.familyId, now);
      throw new AppException(AuthErrors.INVALID_REFRESH_TOKEN);
    }

    const refreshToken = await this.issue(stored.userId, stored.familyId);
    return { refreshToken, user: stored.user };
  }

  async revoke(token: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hash(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async revokeFamily(familyId: string, now: Date): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
