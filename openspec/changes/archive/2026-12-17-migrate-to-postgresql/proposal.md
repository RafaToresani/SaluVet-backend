# Proposal

## Why

La base es MySQL y los servicios de despliegue gratuitos, como Render, ofrecen PostgreSQL pero no MySQL (#107). Pasar a PostgreSQL permite desplegar sin pagar la base. No hay datos que conservar, así que el cambio de motor se hace arrancando con una base vacía.

## What Changes

- El schema de Prisma pasa a `provider = "postgresql"`. Los modelos no cambian: no usan nada propio de MySQL.
- Las 13 migraciones de MySQL se reemplazan por una sola migración inicial de PostgreSQL, generada desde el schema actual. `migration_lock.toml` pasa a `postgresql` y `prisma/reviewed-migrations.json` queda vacío, porque las tres migraciones que listaba dejan de existir.
- **BREAKING**: `DATABASE_URL` debe ser una URL `postgresql://`. Una `mysql://` ya no arranca.
- La base de test (`docker-compose.test.yml`) y el servicio del job de integración del CI pasan a PostgreSQL. La limpieza entre tests usa `TRUNCATE ... CASCADE` en lugar de `SET FOREIGN_KEY_CHECKS`.
- Las búsquedas por texto de dueños, mascotas y usuarios siguen sin distinguir mayúsculas de minúsculas, como en MySQL. PostgreSQL las distingue por defecto.
- Los emails de los usuarios se guardan y se buscan en minúscula. PostgreSQL distingue mayúsculas en el índice único, así que `Admin@x.com` y `admin@x.com` serían dos usuarios y el login dependería de cómo se escribió.
- `.env.example`, README, `docs/migrations.md` y `docs/architecture.md` dejan de mencionar MySQL.

Fuera de alcance:
- migrar datos existentes de MySQL;
- normalizar el email de los dueños: no es único ni se usa para iniciar sesión;
- el despliegue en Render (Dockerfile y pipeline), que va con el área Despliegue de la épica #26;
- cualquier cambio de modelos o de contrato de la API.

## Capabilities

### New Capabilities
- `case-insensitive-matching`: las búsquedas por texto y el email de login no dependen de mayúsculas ni minúsculas.

### Modified Capabilities
- `app-configuration`: `DATABASE_URL` debe ser una URL `postgresql://`.
- `ci-pipeline`: el job de integración dispone de un servicio PostgreSQL.
- `integration-test-setup`: la base de test es PostgreSQL.

## Impact

- `prisma/schema.prisma`, `prisma/migrations/` (se reemplaza completa), `prisma/reviewed-migrations.json`.
- `src/config/constants/env.constants.ts` y su validación; `src/modules/{owners,pets,users}/services/*.service.ts` (búsqueda) y el alta, la edición y el login de usuarios (email).
- `test/integration/` (URL de test y limpieza de la base), `docker-compose.test.yml`, `.github/workflows/ci.yml`, `.env.example`.
- `README.md`, `docs/migrations.md`, `docs/architecture.md`.
- Sin cambios en la forma de la API. Dependencia nueva: ninguna, Prisma ya soporta PostgreSQL.
