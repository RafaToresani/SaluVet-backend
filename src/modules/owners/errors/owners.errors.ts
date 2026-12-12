import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const OwnerErrors = {
  DOES_NOT_EXIST: {
    code: 'OWNER_NOT_FOUND',
    status: HttpStatus.BAD_REQUEST,
    message: 'Owner not found',
  },
  DNI_TAKEN: {
    code: 'OWNER_DNI_TAKEN',
    status: HttpStatus.BAD_REQUEST,
    message: 'DNI is already registered',
  },
  PHONE_TAKEN: {
    code: 'OWNER_PHONE_TAKEN',
    status: HttpStatus.BAD_REQUEST,
    message: 'Phone is already registered',
  },
} satisfies Record<string, ErrorDefinition>;
