import { HttpException } from '@nestjs/common';
import { ErrorDefinition, FieldError } from '../interfaces/error.interfaces';
import { ErrorParams } from '../types/error.types';

export class AppException extends HttpException {
  readonly code: string;

  constructor(
    definition: ErrorDefinition,
    params?: ErrorParams,
    errors?: FieldError[],
  ) {
    const message =
      typeof definition.message === 'function'
        ? definition.message(params ?? {})
        : definition.message;
    super(
      { code: definition.code, message, params, errors },
      definition.status,
    );
    this.code = definition.code;
  }
}
