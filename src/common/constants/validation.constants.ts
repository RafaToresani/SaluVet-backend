export const CONSTRAINT_CODES: Record<string, string> = {
  whitelistValidation: 'UNKNOWN_FIELD',
  isNotEmpty: 'REQUIRED',
  maxLength: 'MAX_LENGTH',
  minLength: 'MIN_LENGTH',
  max: 'MAX_VALUE',
  min: 'MIN_VALUE',
  isString: 'INVALID_TYPE',
  isNumber: 'INVALID_TYPE',
  isInt: 'INVALID_TYPE',
  isBoolean: 'INVALID_TYPE',
  isArray: 'INVALID_TYPE',
  isDate: 'INVALID_TYPE',
  isEmail: 'INVALID_FORMAT',
  matches: 'INVALID_FORMAT',
  isEnum: 'INVALID_FORMAT',
  isPositive: 'NOT_POSITIVE',
};

export const DEFAULT_CODE = 'INVALID_VALUE';
export const REQUIRED_CODE = 'REQUIRED';

export const LIMIT_PARAMS: Record<string, string> = {
  maxLength: 'max',
  minLength: 'min',
  max: 'max',
  min: 'min',
};
