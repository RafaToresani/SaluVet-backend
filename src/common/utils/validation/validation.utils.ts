import { getMetadataStorage, ValidationError } from 'class-validator';
import {
  CONSTRAINT_CODES,
  DEFAULT_CODE,
  LIMIT_PARAMS,
  REQUIRED_CODE,
} from '../../constants/validation.constants';
import { FieldError } from '../../interfaces/error.interfaces';
import { ErrorParams } from '../../types/error.types';

function isMissing({ value, constraints = {} }: ValidationError): boolean {
  if ('whitelistValidation' in constraints) return false;
  if (value === undefined || value === null) return true;
  return value === '' && 'isNotEmpty' in constraints;
}

function limitParams(
  { target, property }: ValidationError,
  constraint: string,
): ErrorParams | undefined {
  const name = LIMIT_PARAMS[constraint];
  if (!name || !target) return undefined;

  const metadata = getMetadataStorage()
    .getTargetValidationMetadatas(target.constructor, '', false, false)
    .find((item) => item.propertyName === property && item.name === constraint);
  const limit: unknown = metadata?.constraints?.[0];

  return typeof limit === 'number' ? { [name]: limit } : undefined;
}

function toFieldErrors(error: ValidationError, field: string): FieldError[] {
  const constraints = Object.entries(error.constraints ?? {});
  if (constraints.length === 0) return [];

  if (isMissing(error)) {
    const [, message] =
      constraints.find(([key]) => key === 'isNotEmpty') ?? constraints[0];
    return [{ field, code: REQUIRED_CODE, message }];
  }

  return constraints.map(([constraint, message]) => ({
    field,
    code: CONSTRAINT_CODES[constraint] ?? DEFAULT_CODE,
    message,
    params: limitParams(error, constraint),
  }));
}

export function toFieldErrorList(
  errors: ValidationError[],
  parent?: string,
): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    return [
      ...toFieldErrors(error, field),
      ...toFieldErrorList(error.children ?? [], field),
    ];
  });
}
