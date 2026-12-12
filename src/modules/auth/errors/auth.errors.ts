import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const AuthErrors = {
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid credentials',
  },
  USER_INACTIVE: {
    code: 'USER_INACTIVE',
    status: HttpStatus.UNAUTHORIZED,
    message: 'User is not active',
  },
  INVALID_REFRESH_TOKEN: {
    code: 'INVALID_REFRESH_TOKEN',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Invalid refresh token',
  },
} satisfies Record<string, ErrorDefinition>;
