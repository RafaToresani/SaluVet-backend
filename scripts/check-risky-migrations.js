const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.join(__dirname, '..');
const DEFAULT_MIGRATIONS_DIR = path.join(REPO_ROOT, 'prisma', 'migrations');
const DEFAULT_REVIEWED_FILE = path.join(
  REPO_ROOT,
  'prisma',
  'reviewed-migrations.json',
);
const MIGRATION_FILE = 'migration.sql';
const GUIDE = 'docs/migrations.md';

const PRISMA_WARNINGS = /^\s*Warnings:\s*$/m;
const DESTRUCTIVE_STATEMENTS = [
  { pattern: /\bDROP\s+TABLE\b/i, reason: 'borra una tabla (DROP TABLE)' },
  { pattern: /\bDROP\s+COLUMN\b/i, reason: 'borra una columna (DROP COLUMN)' },
  {
    pattern: /\bDROP\s+PRIMARY\s+KEY\b/i,
    reason: 'borra una primary key (DROP PRIMARY KEY)',
  },
];

function readReviewed(file) {
  if (!fs.existsSync(file)) return {};
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${file} debe ser un objeto { "<migración>": "<motivo>" }`);
  }
  return parsed;
}

function listMigrations(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function riskReasons(sql) {
  const reasons = [];
  if (PRISMA_WARNINGS.test(sql)) {
    reasons.push('Prisma dejó advertencias al generarla (bloque Warnings)');
  }
  for (const { pattern, reason } of DESTRUCTIVE_STATEMENTS) {
    if (pattern.test(sql)) reasons.push(reason);
  }
  return reasons;
}

function checkReviewedEntries(reviewed, migrations) {
  const problems = [];
  for (const [name, reason] of Object.entries(reviewed)) {
    if (!migrations.includes(name)) {
      problems.push(`${name}: la migración no existe en prisma/migrations`);
    } else if (typeof reason !== 'string' || reason.trim() === '') {
      problems.push(`${name}: falta el motivo de la revisión`);
    }
  }
  return problems;
}

function checkMigrations(migrationsDir, migrations, reviewed) {
  const problems = [];
  for (const name of migrations) {
    const file = path.join(migrationsDir, name, MIGRATION_FILE);
    if (!fs.existsSync(file) || Object.hasOwn(reviewed, name)) continue;
    const reasons = riskReasons(fs.readFileSync(file, 'utf8'));
    if (reasons.length) problems.push(`${name}: ${reasons.join('; ')}`);
  }
  return problems;
}

function main() {
  const migrationsDir = process.argv[2] ?? DEFAULT_MIGRATIONS_DIR;
  const reviewedFile = process.argv[3] ?? DEFAULT_REVIEWED_FILE;
  const reviewed = readReviewed(reviewedFile);
  const migrations = listMigrations(migrationsDir);

  const listProblems = checkReviewedEntries(reviewed, migrations);
  const riskyProblems = checkMigrations(migrationsDir, migrations, reviewed);

  if (listProblems.length) {
    process.stderr.write(
      'Entradas inválidas en la lista de migraciones revisadas:\n' +
        listProblems.map((p) => `  - ${p}\n`).join(''),
    );
  }
  if (riskyProblems.length) {
    process.stderr.write(
      'Migraciones riesgosas sin revisar:\n' +
        riskyProblems.map((p) => `  - ${p}\n`).join('') +
        'Leé el SQL de cada una. Si es correcta, agregala a ' +
        'prisma/reviewed-migrations.json con el motivo. ' +
        `Ver ${GUIDE}.\n`,
    );
  }
  if (listProblems.length || riskyProblems.length) {
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    `Migraciones revisadas: ${migrations.length}, sin riesgos pendientes.\n`,
  );
}

try {
  main();
} catch (error) {
  process.stderr.write(
    `No se pudo revisar las migraciones: ${error.message}\n`,
  );
  process.exitCode = 1;
}
