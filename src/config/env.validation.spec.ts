import { validateEnv } from './env.validation';

const REQUIRED_ENV: Record<string, string> = {
  DATABASE_URL: 'postgresql://user:secret-password@localhost:5432/saluvet',
  VERSION: 'v1',
  JWT_SECRET: 'jwt-secret',
  JWT_EXPIRES_IN: '15m',
  SUPERADMIN_NAME: 'superadmin',
  SUPERADMIN_EMAIL: 'superadmin@saluvet.com',
  SUPERADMIN_PASSWORD: 'password123',
  RESET_PASSWORD_DEFAULT: 'saluvet123',
};

function validationError(env: Record<string, unknown>): string {
  try {
    validateEnv(env);
  } catch (error) {
    return (error as Error).message;
  }
  throw new Error('Expected the environment to be rejected');
}

describe('validateEnv', () => {
  it('accepts an environment with only the required variables', () => {
    expect(validateEnv(REQUIRED_ENV)).toEqual(REQUIRED_ENV);
  });

  it('returns the config unchanged, without converting values', () => {
    const env = { ...REQUIRED_ENV, PORT: '7500', OTHER_VARIABLE: 'x' };

    expect(validateEnv(env)).toEqual(env);
  });

  it('accepts valid optional variables', () => {
    const env = {
      ...REQUIRED_ENV,
      PORT: '7500',
      LOG_LEVEL: 'debug',
      JWT_REFRESH_EXPIRES_IN_DAYS: '30',
      SCHEDULE_CONFIG_START_TIME: '0',
      SCHEDULE_CONFIG_END_TIME: '24',
      RATE_LIMIT_TTL_SECONDS: '60',
      RATE_LIMIT_MAX: '100',
      AUTH_RATE_LIMIT_MAX: '5',
      CORS_ORIGINS: 'http://localhost:5173, https://app.saluvet.com',
    };

    expect(() => validateEnv(env)).not.toThrow();
  });

  it('treats empty optional variables as not defined', () => {
    const env = {
      ...REQUIRED_ENV,
      PORT: '',
      LOG_LEVEL: '',
      JWT_REFRESH_EXPIRES_IN_DAYS: '',
      SCHEDULE_CONFIG_START_TIME: '',
      SCHEDULE_CONFIG_END_TIME: '',
      RATE_LIMIT_TTL_SECONDS: '',
      RATE_LIMIT_MAX: '',
      AUTH_RATE_LIMIT_MAX: '',
      CORS_ORIGINS: '',
    };

    expect(() => validateEnv(env)).not.toThrow();
  });

  it.each(Object.keys(REQUIRED_ENV))('rejects a missing %s', (name) => {
    const env = { ...REQUIRED_ENV };
    delete env[name];

    expect(validationError(env)).toContain(`- ${name}:`);
  });

  it.each(Object.keys(REQUIRED_ENV))('rejects an empty %s', (name) => {
    expect(validationError({ ...REQUIRED_ENV, [name]: '' })).toContain(
      `- ${name}:`,
    );
  });

  it.each([
    ['DATABASE_URL', 'mysql://user@localhost/saluvet'],
    ['DATABASE_URL', '${DATABASE_TYPE}://localhost'],
    ['SUPERADMIN_EMAIL', 'superadmin'],
    ['PORT', 'abc'],
    ['PORT', '3000abc'],
    ['PORT', '0'],
    ['PORT', '65536'],
    ['LOG_LEVEL', 'verbose'],
    ['JWT_REFRESH_EXPIRES_IN_DAYS', '0'],
    ['JWT_REFRESH_EXPIRES_IN_DAYS', '-1'],
    ['SCHEDULE_CONFIG_START_TIME', '25'],
    ['SCHEDULE_CONFIG_END_TIME', '9.5'],
    ['RATE_LIMIT_TTL_SECONDS', '0'],
    ['RATE_LIMIT_MAX', '0'],
    ['AUTH_RATE_LIMIT_MAX', 'abc'],
    ['CORS_ORIGINS', 'http://localhost:5173,not-a-url'],
    ['CORS_ORIGINS', 'ftp://localhost'],
    ['CORS_ORIGINS', 'https://app.saluvet.com/path'],
  ])('rejects %s=%s', (name, value) => {
    expect(validationError({ ...REQUIRED_ENV, [name]: value })).toContain(
      `- ${name}:`,
    );
  });

  it.each([
    ['JWT_SECRET', undefined, 'JWT_SECRET should not be empty'],
    ['DATABASE_URL', 'mysql://x', 'DATABASE_URL must be a postgresql:// URL'],
    ['PORT', 'abc', 'PORT must be an integer number'],
    ['PORT', '65536', 'PORT must not be greater than 65535'],
    [
      'CORS_ORIGINS',
      'not-a-url',
      'CORS_ORIGINS must be a comma-separated list of http or https origins without a path',
    ],
  ])('explains only the first problem of %s=%s', (name, value, expected) => {
    expect(
      validationError({ ...REQUIRED_ENV, [name]: value }).split('\n'),
    ).toContain(`- ${name}: ${expected}`);
  });

  it('reports every invalid variable in a single message', () => {
    const env: Record<string, string> = { ...REQUIRED_ENV, PORT: 'abc' };
    delete env.JWT_SECRET;

    const message = validationError(env);

    expect(message).toMatch(/^Invalid environment configuration:/);
    expect(message).toContain('- JWT_SECRET:');
    expect(message).toContain('- PORT:');
  });

  it('does not include the value of an invalid variable', () => {
    const secretValue = 'mysql://admin:super-secret@db/saluvet';

    const message = validationError({
      ...REQUIRED_ENV,
      DATABASE_URL: secretValue,
    });

    expect(message).toContain('- DATABASE_URL:');
    expect(message).not.toContain(secretValue);
    expect(message).not.toContain('super-secret');
  });

  it('does not include the value of an invalid origin list', () => {
    const message = validationError({
      ...REQUIRED_ENV,
      CORS_ORIGINS: 'http://localhost:5173,private-host',
    });

    expect(message).toContain('- CORS_ORIGINS:');
    expect(message).not.toContain('private-host');
  });
});
