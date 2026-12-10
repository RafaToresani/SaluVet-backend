import { execSync } from 'child_process';
import { applyTestEnvDefaults, assertTestDatabase } from './test-env';

export default function globalSetup(): void {
  applyTestEnvDefaults();
  assertTestDatabase();
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: process.env,
  });
}
