import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerLimitDetail } from '@nestjs/throttler';
import { Response } from 'express';
import { RETRY_AFTER_HEADER } from '../constants/rate-limit.constants';
import { AppException } from '../errors/app.exception';
import { CommonErrors } from '../errors/common.errors';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected throwThrottlingException(
    context: ExecutionContext,
    { timeToBlockExpire }: ThrottlerLimitDetail,
  ): Promise<void> {
    context
      .switchToHttp()
      .getResponse<Response>()
      .header(RETRY_AFTER_HEADER, String(timeToBlockExpire));
    throw new AppException(CommonErrors.RATE_LIMIT_EXCEEDED);
  }
}
