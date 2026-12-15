import { SetMetadata } from '@nestjs/common';
import { AUTH_RATE_LIMIT_KEY } from '../constants/rate-limit.constants';

export function AuthRateLimit() {
  return SetMetadata(AUTH_RATE_LIMIT_KEY, true);
}
