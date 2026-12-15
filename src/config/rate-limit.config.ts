import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ThrottlerModuleOptions } from '@nestjs/throttler';
import {
  AUTH_RATE_LIMIT_KEY,
  AUTH_THROTTLER,
  GLOBAL_THROTTLER,
} from '../common/constants/rate-limit.constants';
import { MILLISECONDS_PER_SECOND } from './constants/rate-limit.constants';

function isAuthRoute(reflector: Reflector, context: ExecutionContext): boolean {
  return (
    reflector.getAllAndOverride<boolean>(AUTH_RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]) === true
  );
}

export function createThrottlerOptions(
  configService: ConfigService,
  reflector: Reflector,
): ThrottlerModuleOptions {
  const ttl =
    configService.getOrThrow<number>('rateLimit.ttlSeconds') *
    MILLISECONDS_PER_SECOND;

  return {
    setHeaders: false,
    throttlers: [
      {
        name: GLOBAL_THROTTLER,
        ttl,
        limit: configService.getOrThrow<number>('rateLimit.max'),
      },
      {
        name: AUTH_THROTTLER,
        ttl,
        limit: configService.getOrThrow<number>('rateLimit.authMax'),
        skipIf: (context) => !isAuthRoute(reflector, context),
      },
    ],
  };
}
