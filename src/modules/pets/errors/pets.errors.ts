import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const PetErrors = {
  NOT_FOUND: {
    code: 'PET_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Pet not found',
  },
  DOES_NOT_EXIST: {
    code: 'PET_NOT_FOUND',
    status: HttpStatus.BAD_REQUEST,
    message: 'Pet not found',
  },
  NAME_TAKEN: {
    code: 'PET_NAME_TAKEN',
    status: HttpStatus.BAD_REQUEST,
    message: 'Owner already has a pet with that name',
  },
  BIRTHDATE_IN_FUTURE: {
    code: 'PET_BIRTHDATE_IN_FUTURE',
    status: HttpStatus.BAD_REQUEST,
    message: 'Birthdate cannot be in the future',
  },
} satisfies Record<string, ErrorDefinition>;
