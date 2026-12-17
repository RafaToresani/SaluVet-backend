export const INVALID_ENV_MESSAGE = 'Invalid environment configuration:';
export const POSTGRES_URL_PATTERN = /^postgres(ql)?:\/\/.+/;
export const POSTGRES_URL_MESSAGE = 'DATABASE_URL must be a postgresql:// URL';
export const DIGITS_PATTERN = /^\d+$/;
export const MIN_PORT = 1;
export const MAX_PORT = 65535;
export const MIN_HOUR = 0;
export const MAX_HOUR = 24;
export const MIN_REFRESH_EXPIRES_IN_DAYS = 1;
export const MIN_RATE_LIMIT = 1;
export const ORIGIN_LIST_SEPARATOR = ',';
export const ORIGIN_PATTERN = /^https?:\/\/[^/\s]+$/;
export const ORIGIN_LIST_MESSAGE =
  'CORS_ORIGINS must be a comma-separated list of http or https origins without a path';
