import { HttpStatus } from '@nestjs/common';
import { ErrorParams } from '../types/error.types';

export interface ErrorDefinition {
  code: string;
  status: HttpStatus;
  message: string | ((params: ErrorParams) => string);
}

export interface FieldError {
  field: string;
  code: string;
  message: string;
  params?: ErrorParams;
}

export interface ErrorBody {
  code?: string;
  message?: string | string[];
  params?: ErrorParams;
  errors?: FieldError[];
}
