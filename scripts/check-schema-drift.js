const { spawnSync } = require('node:child_process');
const path = require('node:path');

const REPO_ROOT = path.join(__dirname, '..');
const PRISMA_CLI = require.resolve('prisma/build/index.js', {
  paths: [REPO_ROOT],
});
const MIGRATIONS_DIR = path.join(REPO_ROOT, 'prisma', 'migrations');
const SCHEMA_FILE = path.join(REPO_ROOT, 'prisma', 'schema.prisma');
const SHADOW_DATABASE = /_shadow$/;
const DIFFERENCES_FOUND = 2;
const GUIDE = 'docs/migrations.md';

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

function databaseName(url) {
  return new URL(url).pathname.replace(/^\//, '');
}

function runPrisma(args, env = process.env) {
  return spawnSync(process.execPath, [PRISMA_CLI, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    env,
  });
}

function prepareShadowDatabase(shadowUrl) {
  return runPrisma(
    ['migrate', 'reset', '--force', '--skip-seed', '--skip-generate'],
    { ...process.env, DATABASE_URL: shadowUrl },
  );
}

function diffSchemaAgainstMigrations(shadowUrl) {
  return runPrisma([
    'migrate',
    'diff',
    '--from-migrations',
    MIGRATIONS_DIR,
    '--to-schema-datamodel',
    SCHEMA_FILE,
    '--shadow-database-url',
    shadowUrl,
    '--script',
    '--exit-code',
  ]);
}

function main() {
  const shadowUrl = process.env.SHADOW_DATABASE_URL;
  if (!shadowUrl) {
    fail(
      'Falta SHADOW_DATABASE_URL: la URL de una base descartable cuyo nombre ' +
        'termine en _shadow, por ejemplo en el PostgreSQL de test (npm run test:db:up). ' +
        `Ver ${GUIDE}.`,
    );
    return;
  }

  const name = databaseName(shadowUrl);
  if (!SHADOW_DATABASE.test(name)) {
    fail(
      `El control se niega a usar la base "${name}": la borra y la recrea ` +
        'para comparar. Usá una base cuyo nombre termine en _shadow.',
    );
    return;
  }

  const prepared = prepareShadowDatabase(shadowUrl);
  if (prepared.status !== 0) {
    fail(
      `No se pudo preparar la base "${name}":\n${prepared.stderr || prepared.stdout}`,
    );
    return;
  }

  const result = diffSchemaAgainstMigrations(shadowUrl);
  if (result.status === 0) {
    process.stdout.write('El schema coincide con las migraciones.\n');
    return;
  }
  if (result.status === DIFFERENCES_FOUND) {
    fail(
      'schema.prisma tiene cambios que ninguna migración cubre. ' +
        'Generá la migración con: npm run migrate:dev -- --name <nombre>\n' +
        `SQL que falta:\n${result.stdout}`,
    );
    return;
  }
  fail(
    `No se pudo comparar el schema con las migraciones:\n${result.stderr || result.stdout}`,
  );
}

try {
  main();
} catch (error) {
  fail(`No se pudo comparar el schema con las migraciones: ${error.message}`);
}
