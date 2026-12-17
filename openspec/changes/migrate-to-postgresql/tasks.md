# Tasks

## 1. Motor, schema y migración inicial

- [x] 1.1 Levantar un PostgreSQL vacío (`docker-compose.test.yml` según la decisión 2) y verificar con `npm run test:db:up` que queda `healthy` en el puerto de test
- [x] 1.2 Cambiar `provider` a `postgresql` en `prisma/schema.prisma`, borrar las 13 carpetas de `prisma/migrations/`, poner `postgresql` en `migration_lock.toml` y vaciar `prisma/reviewed-migrations.json` a `{}`; verificar con `git status` que solo cambiaron esos archivos
- [x] 1.3 Generar la migración inicial con `prisma migrate dev --name init_postgresql` contra la base vacía (decisión 1); verificar que crea una sola carpeta, que su SQL no tiene bloque `Warnings:`, que `npx prisma generate` corre sin errores y que `npm run migrate:check-risky` termina en cero

## 2. Configuración y validación del entorno

- [x] 2.1 Reemplazar `MYSQL_URL_PATTERN` y `MYSQL_URL_MESSAGE` por la versión de PostgreSQL (decisión 3) y actualizar `src/config/env.validation.spec.ts`; verificar con `npm test` que rechaza `mysql://...` sin mostrar el valor y acepta `postgresql://...` (scenarios de `app-configuration`)
- [x] 2.2 Actualizar `.env.example` (`DATABASE_TYPE=postgresql`, puerto 5432) y `DATABASE_URL` por defecto de `test/integration/test-env.ts`; verificar que `npm run start:dev` arranca con la URL de una base PostgreSQL local vacía tras `npm run migrate:deploy`

## 3. Comportamiento sin distinguir mayúsculas

- [x] 3.1 Sumar `mode: 'insensitive'` a cada `contains` de `owners.service.ts`, `pets.service.ts` y `users.service.ts` (decisión 4) y actualizar los `where` esperados en sus `.spec.ts`; verificar con `npm test`
- [x] 3.2 Normalizar el email con `trim().toLowerCase()` en `createUser`, `updateUser` y `findByEmail` de `UsersService` (decisión 5), con tests unitarios para los scenarios de "Email de usuario normalizado" (registro, login con otra capitalización, repetido, cambio de email); verificar con `npm test`
- [x] 3.3 Agregar un test de integración que cubra los scenarios de `case-insensitive-matching` contra PostgreSQL real: búsqueda de un dueño con otra capitalización, y login y registro repetido con otra capitalización del email; verificar con `npm run test:integration`

## 4. Tests de integración y CI

- [x] 4.1 Reescribir `resetDatabase` en `test/integration/helpers/test-app.ts` con `TRUNCATE ... CASCADE` (decisión 6); verificar que los tests de integración existentes pasan y que el superadmin y los servicios clínicos sembrados siguen existiendo tras el reset
- [ ] 4.2 Cambiar el servicio y las dos URLs de `.github/workflows/ci.yml` a PostgreSQL (decisión 2); verificar que el CI del pull request pasa en verde en ambos jobs
- [x] 4.3 Verificar en local con la base de test levantada que `npm run migrate:check-drift` termina en cero con `SHADOW_DATABASE_URL` apuntando a `saluvet_shadow`

## 5. Documentación y specs

- [x] 5.1 Actualizar `README.md` (stack, paso de base de datos, tests de integración, descripción del CI y cómo pasar un `.env` viejo de MySQL), `docs/migrations.md` (URLs de shadow) y `docs/architecture.md` (diagrama y la decisión de MySQL, que pasa a PostgreSQL con el motivo); verificar con `grep -rni mysql README.md docs/ .env.example docker-compose.test.yml .github` que no queda ninguna mención, salvo la que explica el cambio

## 6. Verificación integral

- [x] 6.1 Correr `npm run lint:check`, `npm run build`, `npm test`, `npm run migrate:check-risky`, y con la base de test levantada `npm run migrate:check-drift` y `npm run test:integration`, todo en verde; verificar con `grep -rni mysql src test scripts prisma` que no queda ninguna referencia

## Workflow follow-up

- Revisar el código y esperar el OK antes de commitear.
- Abrir el pull request, mergear y archivar el cambio (`openspec-archive-change`).
