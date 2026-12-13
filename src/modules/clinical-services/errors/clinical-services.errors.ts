import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const ClinicalServiceErrors = {
  NOT_FOUND: {
    code: 'CLINICAL_SERVICE_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Clinical service not found',
  },
  DOES_NOT_EXIST: {
    code: 'CLINICAL_SERVICE_NOT_FOUND',
    status: HttpStatus.BAD_REQUEST,
    message: 'Clinical service not found',
  },
  ALREADY_EXISTS: {
    code: 'CLINICAL_SERVICE_ALREADY_EXISTS',
    status: HttpStatus.BAD_REQUEST,
    message: 'Clinical service already exists',
  },
  NAME_TAKEN: {
    code: 'CLINICAL_SERVICE_NAME_TAKEN',
    status: HttpStatus.BAD_REQUEST,
    message: 'Clinical service name is not available',
  },
  INACTIVE: {
    code: 'CLINICAL_SERVICE_INACTIVE',
    status: HttpStatus.BAD_REQUEST,
    message: 'Clinical service is not active',
  },
  NOT_ENABLED: {
    code: 'CLINICAL_SERVICE_NOT_ENABLED',
    status: HttpStatus.BAD_REQUEST,
    message: 'Veterinarian does not have this service enabled',
  },
  NOT_ENABLED_BY_ID: {
    code: 'CLINICAL_SERVICE_NOT_ENABLED',
    status: HttpStatus.BAD_REQUEST,
    message: ({ serviceId }) =>
      `Veterinarian does not have the service with id ${serviceId} enabled`,
  },
} satisfies Record<string, ErrorDefinition>;
