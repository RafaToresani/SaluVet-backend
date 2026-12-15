export const LOG_DESTINATION = 'LOG_DESTINATION';
export const REQUEST_LOGGER = 'REQUEST_LOGGER';
export const REQUEST_ID_HEADER = 'X-Request-Id';
export const DEFAULT_LOG_LEVEL = 'info';
export const PRISMA_ERROR_PREFIX = 'PrismaClient';
export const STACK_FRAME_PATTERN = /^\s+at .+:\d+:\d+\)?$/;
export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;
