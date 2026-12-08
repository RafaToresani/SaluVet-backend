# Design

## Context

- La base es MySQL (`provider = "mysql"`, 12 migraciones) y se accede solo con Prisma (sin SQL crudo en `src/`).
- `AppModule` siembra al arrancar (`onApplicationBootstrap`): el superadmin y los servicios clínicos (`src/common/seeds`).
- `main.ts` aplica el prefijo `api/v1`, `ValidationPipe`, `HttpExceptionFilter` e interceptores, que `AppModule` no tiene: hoy un test que cree la app desde `AppModule` probaría una app distinta.
- `ConfigModule` carga `.env`; las variables ya presentes en `process.env` tienen prioridad sobre ese archivo.
- Los tests unitarios usan `rootDir: src` y `testRegex .spec.ts`, así que no recogen nada de `test/`. `npm run lint:check` cubre `test/**/*.ts`.
- Docker 29.10.1 y Compose v5.8.1 disponibles en el equipo de desarrollo. Ver proposal.md para la motivación.

## Goals / Non-Goals

**Goals:**
- Que un test de integración se escriba con un helper y una línea de limpieza, y corra igual en local y en CI.
- Que sea imposible, por accidente, truncar la base de desarrollo.

**Non-Goals:**
- Paralelizar suites (una sola base, se corre en serie) ni cubrir módulos concretos.

## Decisions

- **docker-compose (`docker-compose.test.yml`) en local; `services:` de GitHub Actions en CI.** Mismo motor y versión en ambos (imagen `${MYSQL_IMAGE:-mysql:8.4}`, a confirmar contra la versión de producción). Puerto de host 3307 para no chocar con un MySQL local en 3306; `tmpfs` en el datadir (rápido y descartable) y `healthcheck` para `up --wait`. Alternativa: Testcontainers, descartada por pedido del usuario (más automático pero agrega dependencia y es más difícil de depurar).
- **Entorno de test por código, sin `.env.test`.** Un archivo `setupFiles` de Jest asigna defaults con `??=` (`DATABASE_URL`, `VERSION=v1`, `SUPERADMIN_*`, `JWT_*`, etc.) antes de cargar la app; el CI pisa `DATABASE_URL` por variable de entorno. Como `process.env` gana sobre `.env`, la base de desarrollo nunca se usa. Alternativa: `.env.test` + `dotenv`, descartada porque agrega un archivo más que sincronizar y una dependencia directa.
- **Migraciones en `globalSetup` de Jest** (`prisma migrate deploy` con `execSync` y el `DATABASE_URL` de test), no en el script de npm. Evita sintaxis de variables de entorno distinta en Windows y Linux y hace que `npm run test:integration` funcione igual en todos lados. `migrate deploy` es idempotente (cubre "base ya migrada").
- **Guarda de seguridad en `globalSetup`:** abortar si el nombre de la base de `DATABASE_URL` no termina en `_test`. La limpieza usa `TRUNCATE`, así que esta guarda es la protección real.
- **`configureApp(app)` en `src/config/configure-app.ts`**, usada por `main.ts` y por el helper de test. Mueve la configuración tal cual, sin cambiar orden ni valores; Swagger queda en `main.ts` (es documentación, no comportamiento de la API). Alternativa: duplicar la configuración en los tests, descartada porque diverge en silencio.
- **Limpieza: `TRUNCATE` de todas las tablas excepto `_prisma_migrations`, con `FOREIGN_KEY_CHECKS` apagado durante la operación, y re-siembra llamando a `app.get(AppModule).onApplicationBootstrap()`.** Los nombres de tablas se leen de `information_schema`, así que no hay lista que mantener cuando se agreguen modelos. Alternativa: transacción con rollback por test, descartada porque los servicios usan `$transaction` propias y no se puede envolver la app en una transacción externa. Se verifica al implementar que `app.get(AppModule)` resuelve; si no, se expone un método público de seed.
- **Serie con `--runInBand`** (`maxWorkers: 1`): hay una única base compartida.
- **Archivos `*.int-spec.ts` en `test/integration/` con `test/jest-integration.json` propio** (`rootDir` en `test/`, `moduleNameMapper` para `src/` y `generated/`, `setupFiles`, `globalSetup`). El nombre distinto evita que `npm test` los tome incluso si cambia el `rootDir`.
- **Job `integration` separado en el CI,** con `services.mysql` (misma imagen y base `saluvet_test`, healthcheck), `npx prisma generate` y `npm run test:integration`. Mantiene al job unitario sin base, como exige `ci-pipeline`.

## Risks / Trade-offs

- [`TRUNCATE` contra la base equivocada] → guarda por nombre `_test` y defaults de entorno que nunca apuntan a desarrollo.
- [`app.get(AppModule)` no resuelve o la re-siembra falla] → se detecta con el test de aislamiento; plan B: método público de seed.
- [Versión de MySQL distinta a producción] → imagen parametrizada y versión anotada en el README; confirmar con el usuario la de producción.
- [Docker obligatorio en local] → documentado; el CI no lo necesita.
- [Suite más lenta que los unitarios] → por eso va en su propio comando y job.

## Open Questions

- Versión exacta de MySQL de producción (se asume 8.4); ajustar la imagen si difiere.
