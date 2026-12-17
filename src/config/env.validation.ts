import { plainToInstance, Transform } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidationError,
  validateSync,
} from 'class-validator';
import {
  DIGITS_PATTERN,
  INVALID_ENV_MESSAGE,
  MAX_HOUR,
  MAX_PORT,
  MIN_HOUR,
  MIN_PORT,
  MIN_RATE_LIMIT,
  MIN_REFRESH_EXPIRES_IN_DAYS,
  POSTGRES_URL_MESSAGE,
  POSTGRES_URL_PATTERN,
  ORIGIN_LIST_MESSAGE,
  ORIGIN_PATTERN,
} from './constants/env.constants';
import { splitOrigins } from './utils/env.utils';
import { EnvTransformParams } from './interfaces/env.interfaces';
import { LOG_LEVELS } from './constants/logger.constants';

function isProvided(_env: object, value: unknown): boolean {
  return value !== undefined && value !== null && value !== '';
}

function toInteger({ value }: EnvTransformParams): number | string | undefined {
  return value !== undefined && DIGITS_PATTERN.test(value)
    ? Number(value)
    : value;
}

function toOriginList({
  value,
}: EnvTransformParams): string[] | string | undefined {
  return value !== undefined && value.trim() !== ''
    ? splitOrigins(value)
    : value;
}

export class EnvironmentVariables {
  @IsString()
  @Matches(POSTGRES_URL_PATTERN, { message: POSTGRES_URL_MESSAGE })
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  VERSION: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_EXPIRES_IN: string;

  @IsString()
  @IsNotEmpty()
  SUPERADMIN_NAME: string;

  @IsEmail()
  @IsNotEmpty()
  SUPERADMIN_EMAIL: string;

  @IsString()
  @IsNotEmpty()
  SUPERADMIN_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  RESET_PASSWORD_DEFAULT: string;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Max(MAX_PORT)
  @Min(MIN_PORT)
  @IsInt()
  PORT?: number;

  @ValidateIf(isProvided)
  @IsIn(LOG_LEVELS)
  LOG_LEVEL?: string;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Min(MIN_REFRESH_EXPIRES_IN_DAYS)
  @IsInt()
  JWT_REFRESH_EXPIRES_IN_DAYS?: number;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Max(MAX_HOUR)
  @Min(MIN_HOUR)
  @IsInt()
  SCHEDULE_CONFIG_START_TIME?: number;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Max(MAX_HOUR)
  @Min(MIN_HOUR)
  @IsInt()
  SCHEDULE_CONFIG_END_TIME?: number;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Min(MIN_RATE_LIMIT)
  @IsInt()
  RATE_LIMIT_TTL_SECONDS?: number;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Min(MIN_RATE_LIMIT)
  @IsInt()
  RATE_LIMIT_MAX?: number;

  @ValidateIf(isProvided)
  @Transform(toInteger)
  @Min(MIN_RATE_LIMIT)
  @IsInt()
  AUTH_RATE_LIMIT_MAX?: number;

  @ValidateIf(isProvided)
  @Transform(toOriginList)
  @Matches(ORIGIN_PATTERN, { each: true, message: ORIGIN_LIST_MESSAGE })
  @IsArray({ message: ORIGIN_LIST_MESSAGE })
  CORS_ORIGINS?: string[];
}

function describeError(error: ValidationError): string {
  const messages = Object.values(error.constraints ?? {});
  return `- ${error.property}: ${messages.join('; ')}`;
}

export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const env = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(env, { stopAtFirstError: true });
  if (errors.length > 0) {
    throw new Error(
      [INVALID_ENV_MESSAGE, ...errors.map(describeError)].join('\n'),
    );
  }
  return config;
}
