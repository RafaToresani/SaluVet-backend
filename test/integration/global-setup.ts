import { execSync } from 'child_process';
import { applyTestEnv, assertTestDatabase } from './test-env';

export default function globalSetup(): void {
  applyTestEnv();
  assertTestDatabase();
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: process.env,
  });
}
