# Proposal

## Why

La aplicación arranca aunque falten variables críticas como `JWT_SECRET` o `DATABASE_URL`, o aunque tengan un valor inválido, y falla recién cuando algo las usa: al primer login, al crear el superadmin o al conectar a la base (#97). El error llega tarde y lejos de la causa.

## What Changes

- Al arrancar, la aplicación valida las variables de entorno. Si alguna obligatoria falta o alguna tiene un valor inválido, no arranca.
- El error nombra cada variable con problema y qué se esperaba, sin mostrar su valor.
- Obligatorias: `DATABASE_URL`, `VERSION`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` y `RESET_PASSWORD_DEFAULT`.
- Opcionales, con el valor por defecto actual, pero validadas si se definen: `PORT`, `LOG_LEVEL`, `JWT_REFRESH_EXPIRES_IN_DAYS`, `SCHEDULE_CONFIG_START_TIME` y `SCHEDULE_CONFIG_END_TIME`.
- `.env.example` usa los nombres que lee el código para el horario de la agenda: hoy declara `DEFAULT_STARTIME` y `DEFAULT_ENDTIME`, que nadie lee.

Fuera de alcance:
- exigir un largo mínimo o una complejidad para `JWT_SECRET`;
- validar las variables `DATABASE_TYPE`, `DATABASE_HOST` y demás partes de la URL, que solo sirven para armar `DATABASE_URL` en el `.env`;
- variables nuevas de CORS o rate limiting, que llegan con `add-rate-limiting-and-headers`.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-configuration`: requirement nuevo para validar las variables de entorno al arrancar.

## Impact

- `src/config/`: archivo nuevo con la validación y su test unitario.
- `src/app.module.ts`: `ConfigModule.forRoot` recibe `validate`.
- `.env.example`, `docs/architecture.md`.
- Sin dependencias nuevas: usa `class-validator` y `class-transformer`, ya instaladas.
- Los tests de integración ya definen todas las obligatorias en `test/integration/test-env.ts`.
- Sin cambios de API ni de base de datos.
