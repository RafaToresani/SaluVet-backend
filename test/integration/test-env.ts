const TEST_ENV_DEFAULTS: Record<string, string> = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5433/saluvet_test',
  NODE_ENV: 'test',
  VERSION: 'v1',
  JWT_SECRET: 'integration-test-secret',
  JWT_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_IN_DAYS: '7',
  SUPERADMIN_EMAIL: 'superadmin@saluvet.test',
  SUPERADMIN_PASSWORD: 'password123',
  SUPERADMIN_NAME: 'superadmin',
  RESET_PASSWORD_DEFAULT: 'saluvet123',
  RATE_LIMIT_MAX: '10000',
  AUTH_RATE_LIMIT_MAX: '10000',
};

export const TEST_SUPERADMIN = {
  email: TEST_ENV_DEFAULTS.SUPERADMIN_EMAIL,
  password: TEST_ENV_DEFAULTS.SUPERADMIN_PASSWORD,
};

export function applyTestEnvDefaults(): void {
  for (const [key, value] of Object.entries(TEST_ENV_DEFAULTS)) {
    process.env[key] ??= value;
  }
}

export function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL ?? '';
  const databaseName = url.split('?')[0].split('/').pop() ?? '';
  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Integration tests refuse to run: the database "${databaseName}" does not end in "_test". Check DATABASE_URL.`,
    );
  }
}
