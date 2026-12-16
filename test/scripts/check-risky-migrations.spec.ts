import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCRIPT = join(__dirname, '../../scripts/check-risky-migrations.js');

const CREATE_TABLE = 'CREATE TABLE `owners` (`id` VARCHAR(191) NOT NULL);';
const ADD_OPTIONAL_COLUMN =
  'ALTER TABLE `owners` ADD COLUMN `phone` VARCHAR(191) NULL;';
const DROP_COLUMN = 'ALTER TABLE `owners` DROP COLUMN `phone`;';
const DROP_TABLE = 'DROP TABLE `owners`;';
const DROP_PRIMARY_KEY = 'ALTER TABLE `owners` DROP PRIMARY KEY;';
const DROP_FOREIGN_KEY =
  'ALTER TABLE `pets` DROP FOREIGN KEY `pets_ownerId_fkey`;';
const DROP_INDEX = 'DROP INDEX `owners_email_key` ON `owners`;';
const PRISMA_WARNINGS = [
  '/*',
  '  Warnings:',
  '',
  '  - Added the required column `totalPrice` to the `appointments` table without a default value. This is not possible if the table is not empty.',
  '',
  '*/',
  'ALTER TABLE `appointments` ADD COLUMN `totalPrice` DOUBLE NOT NULL;',
].join('\n');

let workDir: string;
let migrationsDir: string;
let reviewedFile: string;

function addMigration(name: string, sql: string) {
  mkdirSync(join(migrationsDir, name));
  writeFileSync(join(migrationsDir, name, 'migration.sql'), sql);
}

function writeReviewed(entries: Record<string, unknown>) {
  writeFileSync(reviewedFile, JSON.stringify(entries));
}

function runCheck() {
  return spawnSync(process.execPath, [SCRIPT, migrationsDir, reviewedFile], {
    encoding: 'utf8',
  });
}

beforeEach(() => {
  workDir = mkdtempSync(join(tmpdir(), 'check-risky-migrations-'));
  migrationsDir = join(workDir, 'migrations');
  reviewedFile = join(workDir, 'reviewed-migrations.json');
  mkdirSync(migrationsDir);
  writeReviewed({});
});

afterEach(() => {
  rmSync(workDir, { recursive: true, force: true });
});

describe('check-risky-migrations', () => {
  describe('Migraciones riesgosas revisadas', () => {
    it.each([
      ['DROP COLUMN', DROP_COLUMN, /DROP COLUMN/],
      ['DROP TABLE', DROP_TABLE, /DROP TABLE/],
      ['DROP PRIMARY KEY', DROP_PRIMARY_KEY, /DROP PRIMARY KEY/],
      ['advertencias de Prisma', PRISMA_WARNINGS, /Warnings/],
      [
        'minúsculas',
        'alter table `owners` drop column `phone`;',
        /DROP COLUMN/,
      ],
    ])('reporta una migración sin revisar con %s', (_case, sql, reason) => {
      addMigration('20260101000000_risky', sql);

      const { status, stderr } = runCheck();

      expect(status).toBe(1);
      expect(stderr).toContain('20260101000000_risky');
      expect(stderr).toMatch(reason);
      expect(stderr).toContain('reviewed-migrations.json');
    });

    it('no reporta una migración riesgosa que figura en la lista con motivo', () => {
      addMigration('20260101000000_risky', DROP_COLUMN);
      writeReviewed({ '20260101000000_risky': 'La columna nunca se usó.' });

      const { status, stderr } = runCheck();

      expect(status).toBe(0);
      expect(stderr).toBe('');
    });

    it.each([
      ['crea una tabla', CREATE_TABLE],
      ['agrega una columna opcional', ADD_OPTIONAL_COLUMN],
      ['borra una foreign key', DROP_FOREIGN_KEY],
      ['borra un índice', DROP_INDEX],
    ])('no reporta una migración que %s', (_case, sql) => {
      addMigration('20260101000000_safe', sql);

      const { status, stdout, stderr } = runCheck();

      expect(status).toBe(0);
      expect(stderr).toBe('');
      expect(stdout).toMatch(/Migraciones revisadas: 1,/);
    });

    it('reporta solo las migraciones riesgosas sin revisar', () => {
      addMigration('20260101000000_safe', CREATE_TABLE);
      addMigration('20260102000000_reviewed', DROP_TABLE);
      addMigration('20260103000000_pending', DROP_COLUMN);
      writeReviewed({ '20260102000000_reviewed': 'Tabla vacía.' });

      const { status, stderr } = runCheck();

      expect(status).toBe(1);
      expect(stderr).toContain('20260103000000_pending');
      expect(stderr).not.toContain('20260101000000_safe');
      expect(stderr).not.toContain('20260102000000_reviewed');
    });
  });

  describe('Lista de migraciones revisadas', () => {
    it.each([
      ['vacío', ''],
      ['con solo espacios', '   '],
      ['que no es texto', 42],
    ])('rechaza una entrada con el motivo %s', (_case, reason) => {
      addMigration('20260101000000_risky', DROP_COLUMN);
      writeReviewed({ '20260101000000_risky': reason });

      const { status, stderr } = runCheck();

      expect(status).toBe(1);
      expect(stderr).toContain('20260101000000_risky');
      expect(stderr).toMatch(/motivo/);
    });

    it('rechaza una entrada de una migración que no existe', () => {
      addMigration('20260101000000_safe', CREATE_TABLE);
      writeReviewed({ '20991231000000_missing': 'No existe.' });

      const { status, stderr } = runCheck();

      expect(status).toBe(1);
      expect(stderr).toContain('20991231000000_missing');
      expect(stderr).toMatch(/no existe/);
    });

    it('falla si la lista no es un objeto', () => {
      addMigration('20260101000000_safe', CREATE_TABLE);
      writeFileSync(reviewedFile, '["20260101000000_safe"]');

      const { status, stderr } = runCheck();

      expect(status).toBe(1);
      expect(stderr).toMatch(/objeto/);
    });
  });
});
