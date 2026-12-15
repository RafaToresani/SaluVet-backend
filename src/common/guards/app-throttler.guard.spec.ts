import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ThrottlerLimitDetail,
  ThrottlerModuleOptions,
  ThrottlerStorage,
} from '@nestjs/throttler';
import { AppException } from '../errors/app.exception';
import { CommonErrors } from '../errors/common.errors';
import { AppThrottlerGuard } from './app-throttler.guard';

type ThrowThrottling = (
  context: ExecutionContext,
  detail: ThrottlerLimitDetail,
) => Promise<void>;

function createContext(header: jest.Mock): ExecutionContext {
  return {
    switchToHttp: () => ({ getResponse: () => ({ header }) }),
  } as unknown as ExecutionContext;
}

describe('AppThrottlerGuard', () => {
  const guard = new AppThrottlerGuard(
    [] as ThrottlerModuleOptions,
    {} as ThrottlerStorage,
    new Reflector(),
  );
  const exposedGuard = guard as unknown as {
    throwThrottlingException: ThrowThrottling;
  };

  it('sets Retry-After and throws RATE_LIMIT_EXCEEDED', () => {
    const header = jest.fn();
    const detail = { timeToBlockExpire: 42 } as ThrottlerLimitDetail;

    let thrown: unknown;
    try {
      void exposedGuard.throwThrottlingException(createContext(header), detail);
    } catch (error) {
      thrown = error;
    }

    expect(header).toHaveBeenCalledWith('Retry-After', '42');
    expect(thrown).toBeInstanceOf(AppException);
    expect((thrown as AppException).code).toBe(
      CommonErrors.RATE_LIMIT_EXCEEDED.code,
    );
    expect((thrown as AppException).getStatus()).toBe(
      HttpStatus.TOO_MANY_REQUESTS,
    );
  });
});
