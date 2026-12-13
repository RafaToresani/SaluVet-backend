import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../interfaces/error.interfaces';

export const CommonErrors = {
  VALIDATION: {
    code: 'VALIDATION_ERROR',
    status: HttpStatus.BAD_REQUEST,
    message: 'Validation failed',
  },
  ROLE_MISSING: {
    code: 'ROLE_MISSING',
    status: HttpStatus.FORBIDDEN,
    message: 'User role not found',
  },
  ROLE_NOT_ALLOWED: {
    code: 'ROLE_NOT_ALLOWED',
    status: HttpStatus.FORBIDDEN,
    message: ({ role }) => `Access denied for role ${role}`,
  },
} satisfies Record<string, ErrorDefinition>;
