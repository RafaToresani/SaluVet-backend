const TEST_ENV_DEFAULTS: Record<string, string> = {
  DATABASE_URL: 'mysql://root:root@localhost:3307/saluvet_test',
  NODE_ENV: 'test',
  VERSION: 'v1',
  JWT_SECRET: 'integration-test-secret',
  JWT_EXPIRES_IN: '1h',
  SUPERADMIN_EMAIL: 'superadmin@saluvet.test',
  SUPERADMIN_PASSWORD: 'password123',
  SUPERADMIN_NAME: 'superadmin',
  RESET_PASSWORD_DEFAULT: 'saluvet123',
};

export const TEST_SUPERADMIN = {
  email: TEST_ENV_DEFAULTS.SUPERADMIN_EMAIL,
  password: TEST_ENV_DEFAULTS.SUPERADMIN_PASSWORD,
};

/**
 * Sets the integration-test environment. Variables already present in
 * process.env (for example DATABASE_URL in CI) are kept, and the development
 * `.env` file is never used because process.env wins over it.
 */
export function applyTestEnv(): void {
  for (const [key, value] of Object.entries(TEST_ENV_DEFAULTS)) {
    process.env[key] ??= value;
  }
}

/** Refuses to run against a database that is not explicitly a test one. */
export function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL ?? '';
  const databaseName = url.split('?')[0].split('/').pop() ?? '';
  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Integration tests refuse to run: the database "${databaseName}" does not end in "_test". Check DATABASE_URL.`,
    );
  }
}
