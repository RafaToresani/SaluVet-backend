import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const UserErrors = {
  NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'User not found',
  },
  DOES_NOT_EXIST: {
    code: 'USER_NOT_FOUND',
    status: HttpStatus.BAD_REQUEST,
    message: 'User not found',
  },
  VET_NOT_FOUND: {
    code: 'VET_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Veterinarian not found',
  },
  NOT_A_VET: {
    code: 'USER_NOT_VETERINARIAN',
    status: HttpStatus.BAD_REQUEST,
    message: 'User is not a veterinarian',
  },
  NOT_A_VET_FORBIDDEN: {
    code: 'USER_NOT_VETERINARIAN',
    status: HttpStatus.FORBIDDEN,
    message: 'User is not a veterinarian',
  },
  EMAIL_TAKEN: {
    code: 'EMAIL_TAKEN',
    status: HttpStatus.CONFLICT,
    message: 'Email is already registered',
  },
  SUPERADMIN_EXISTS: {
    code: 'SUPERADMIN_ALREADY_EXISTS',
    status: HttpStatus.CONFLICT,
    message: 'A superadmin already exists',
  },
  SUPERADMIN_ROLE_NOT_ALLOWED: {
    code: 'SUPERADMIN_ROLE_NOT_ALLOWED',
    status: HttpStatus.BAD_REQUEST,
    message: 'Role cannot be changed to superadmin',
  },
  PASSWORD_MISMATCH: {
    code: 'PASSWORD_MISMATCH',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Passwords do not match',
  },
  PASSWORD_RESET_UNAVAILABLE: {
    code: 'PASSWORD_RESET_UNAVAILABLE',
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    message: 'Reset password is not available',
  },
} satisfies Record<string, ErrorDefinition>;
