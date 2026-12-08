# Tasks

## 1. Configuración compartida de la app

- [ ] 1.1 Extraer a `src/config/configure-app.ts` la función `configureApp(app)` con prefijo, `ValidationPipe`, filtro e interceptores de `main.ts`, y usarla desde `main.ts` (Swagger se queda en `main.ts`). Verificar con `npm run build` y `npm test` en verde, y arrancando `npm run start` y consultando `/docs` y un endpoint con el prefijo `api/v1`.

## 2. Base de datos de test

- [ ] 2.1 Crear `docker-compose.test.yml` (servicio MySQL con imagen `${MYSQL_IMAGE:-mysql:8.4}`, puerto 3307, base `saluvet_test`, `tmpfs`, `healthcheck`) y los scripts `test:db:up` / `test:db:down` en `package.json`. Verificar que `npm run test:db:up` deja el contenedor `healthy` y `npm run test:db:down` lo elimina.

## 3. Infraestructura de integración

- [ ] 3.1 Crear `test/jest-integration.json` (`rootDir`, `testRegex` `\.int-spec\.ts$`, `moduleNameMapper` para `src/` y `generated/`, `setupFiles`, `globalSetup`, una sola worker) y el script `test:integration`. Verificar que `npm run test:integration` arranca Jest con esa config y que `npm test` no recoge ningún `.int-spec.ts`.
- [ ] 3.2 Crear `test/integration/setup-env.ts` (defaults de entorno con `??=`) y `test/integration/global-setup.ts` (guarda de nombre `_test` y `prisma migrate deploy`). Verificar contra la base de test vacía que se aplican las 12 migraciones, que una segunda corrida no falla, y que con `DATABASE_URL` apuntando a una base sin sufijo `_test` la suite aborta sin tocar datos.
- [ ] 3.3 Crear el helper `test/integration/helpers` con `createTestApp()` (usa `configureApp`) y `resetDatabase(app)` (`TRUNCATE` de todas las tablas salvo `_prisma_migrations` y re-siembra). Verificar con el test de aislamiento de la tarea 4.1.

## 4. Tests de integración

- [ ] 4.1 Crear `test/integration/database-reset.int-spec.ts`: crea un registro, restablece la base y verifica que el registro ya no existe y que el superadmin y los servicios clínicos siguen presentes. Verificar que pasa con `npm run test:integration`.
- [ ] 4.2 Crear `test/integration/auth-login.int-spec.ts`: `POST /api/v1/auth/login` con el superadmin devuelve `accessToken`; con contraseña incorrecta devuelve error de autenticación sin `accessToken`; un cuerpo con propiedades extra devuelve error de validación. Verificar que pasan y que fallan si se quita `configureApp` del helper.
- [ ] 4.3 Eliminar `test/app.e2e-spec.ts`, `test/jest-e2e.json` y el script `test:e2e`. Verificar con `grep` que no quedan referencias y que `npm run lint:check`, `npm run build` y `npm test` pasan.

## 5. CI

- [ ] 5.1 Agregar a `.github/workflows/ci.yml` el job `integration` (servicio MySQL con healthcheck, `DATABASE_URL` de test, `npm ci`, `npx prisma generate`, `npm run test:integration`) sin tocar el job `validate`. Verificar la sintaxis y, en el pull request, que ambos jobs corren y pasan, y que el job `validate` no declara servicios.

## 6. Documentación

- [ ] 6.1 Documentar en `README.md` el requisito de Docker, los comandos `test:db:up`, `test:integration` y `test:db:down`, la versión de MySQL y el job del CI. Verificar ejecutando los comandos tal como quedaron escritos.

## Workflow follow-up

- Con el CI en verde en el pull request, archivar el change (`add-integration-test-setup`) en el mismo PR (`openspec-archive-change`) y mergear; verificar que #30 quedó cerrado.
- Anotar aparte, como sugerencia: subir `actions/checkout` y `actions/setup-node` a versiones que no usen Node 20.
