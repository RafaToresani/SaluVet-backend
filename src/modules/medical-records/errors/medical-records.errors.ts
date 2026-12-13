import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const MedicalRecordErrors = {
  NOT_FOUND: {
    code: 'MEDICAL_RECORD_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Medical record not found',
  },
  ALREADY_EXISTS: {
    code: 'MEDICAL_RECORD_ALREADY_EXISTS',
    status: HttpStatus.BAD_REQUEST,
    message: 'Medical record already exists',
  },
  VACCINE_NOT_FOUND: {
    code: 'VACCINE_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Vaccine not found',
  },
  CREATE_FORBIDDEN: {
    code: 'MEDICAL_RECORD_CREATE_NOT_ALLOWED',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Veterinarian is not allowed to create the medical record',
  },
  UPDATE_FORBIDDEN: {
    code: 'MEDICAL_RECORD_UPDATE_NOT_ALLOWED',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Veterinarian is not allowed to update the medical record',
  },
  VACCINE_CREATE_FORBIDDEN: {
    code: 'VACCINE_CREATE_NOT_ALLOWED',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Veterinarian is not allowed to create the vaccine',
  },
  VACCINE_UPDATE_FORBIDDEN: {
    code: 'VACCINE_UPDATE_NOT_ALLOWED',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Veterinarian is not allowed to update the vaccine',
  },
  VACCINE_DELETE_FORBIDDEN: {
    code: 'VACCINE_DELETE_NOT_ALLOWED',
    status: HttpStatus.UNAUTHORIZED,
    message: 'Veterinarian is not allowed to delete the vaccine',
  },
} satisfies Record<string, ErrorDefinition>;
