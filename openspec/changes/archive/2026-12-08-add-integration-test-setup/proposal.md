# Proposal

Ticket: [#30](https://github.com/RafaToresani/SaluVet-backend/issues/30) · Rama: `test-30/add-integration-test-setup`

## Why

Los 17 specs son unitarios con Prisma mockeado, así que ningún test toca una base real: no verifican queries, esquema, migraciones ni el stack HTTP completo (pipes, guards, filtros). El e2e actual es el scaffold de Nest (espera `Hello World` en `/`, ruta que no existe) y nunca corre. Los cambios que siguen (`prevent-double-booking`, `harden-auth`, permisos de endpoints) no se pueden probar sin esta base.

## What Changes

- Base MySQL de test descartable con `docker-compose.test.yml` (imagen parametrizable, puerto distinto al de la DB de desarrollo).
- Suite de integración en `test/integration/` con su propia config de Jest y el script `npm run test:integration`. Aplica las migraciones (`prisma migrate deploy`) antes de correr y limpia los datos entre tests.
- Refactor sin cambio de comportamiento: extraer a `configureApp(app)` la configuración HTTP de `main.ts` (prefijo `api/v1`, `ValidationPipe`, filtro de excepciones, interceptores), para que la app de test sea la misma que la real. El Swagger queda en `main.ts`.
- Un smoke test real: `POST /api/v1/auth/login` con el superadmin que siembra `AppModule`, más una verificación de que la limpieza deja la DB en un estado conocido.
- Job separado `integration` en el CI con un servicio MySQL. El job de tests unitarios sigue sin base de datos.
- **BREAKING (solo tooling):** se eliminan `test/app.e2e-spec.ts`, `test/jest-e2e.json` y el script `test:e2e`; los reemplaza `test:integration`.
- Documentar en `README.md` cómo correr los tests de integración.

Fuera de alcance: tests de integración por módulo (tickets siguientes), Dockerfile, migrar a Postgres, datos de prueba más allá del smoke test.

## Capabilities

### New Capabilities
- `integration-test-setup`: infraestructura para correr tests de integración contra una base MySQL real y aislada, con la app configurada igual que en producción.

### Modified Capabilities
- `ci-pipeline`: se agrega la ejecución de los tests de integración en un job con base de datos.

## Impact

- Archivos nuevos: `docker-compose.test.yml`, `test/jest-integration.json`, `test/integration/*` (setup de entorno, helpers y smoke test), `src/config/configure-app.ts`.
- Modificados: `src/main.ts`, `package.json` (scripts), `.github/workflows/ci.yml`, `README.md`. Eliminados: scaffold e2e.
- Requiere Docker para correr los tests en local; en el CI usa un servicio MySQL de GitHub Actions.
- `AppModule` siembra datos al arrancar (`onApplicationBootstrap`); la limpieza entre tests debe volver a sembrarlos.
