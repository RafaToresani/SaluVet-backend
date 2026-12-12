import { ValidationError } from 'class-validator';
import { toFieldErrorList } from '../utils/validation/validation.utils';
import { AppException } from './app.exception';
import { CommonErrors } from './common.errors';

export function validationExceptionFactory(
  errors: ValidationError[],
): AppException {
  return new AppException(
    CommonErrors.VALIDATION,
    undefined,
    toFieldErrorList(errors),
  );
}
