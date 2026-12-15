# Proposal

## Why

La API no limita requests, no manda headers de seguridad ni define CORS (#97). Cualquiera puede probar contraseñas en `POST /auth/login` sin freno, y no hay una lista de orígenes permitidos para cuando exista el frontend.

## What Changes

- **Rate limiting por IP** en toda la API, con un límite general y uno más estricto en `POST /auth/login` y `POST /auth/refresh`.
- Al superar un límite, la API responde `429` con un `code` estable (`RATE_LIMIT_EXCEEDED`), el formato de error de siempre y el header `Retry-After`.
- **Headers de seguridad** en todas las respuestas, mediante `helmet`. Swagger (`/docs`) sigue funcionando.
- **CORS** con orígenes configurables en `CORS_ORIGINS` (lista separada por comas). Si no está definida, no se habilita ningún origen externo.
- Variables nuevas, opcionales y validadas al arrancar: `CORS_ORIGINS`, `RATE_LIMIT_TTL_SECONDS`, `RATE_LIMIT_MAX` y `AUTH_RATE_LIMIT_MAX`.
- Dependencias nuevas: `@nestjs/throttler` y `helmet`.

Fuera de alcance:
- límite por cuenta (email) además de por IP, o bloqueo temporal de cuentas;
- guardar los contadores en un almacenamiento compartido (Redis) para varias instancias;
- configurar `trust proxy` para leer la IP real detrás de un proxy: no hay un despliegue definido.

## Capabilities

### New Capabilities
- `http-security`: protecciones de la API frente a abuso y del lado del navegador: límite de requests, headers de seguridad y orígenes permitidos.

### Modified Capabilities

## Impact

- `src/config/configure-app.ts` (`helmet` y CORS), `src/config/configuration.ts`, `src/config/env.validation.ts`.
- `src/app.module.ts` (módulo y guard de rate limiting), `src/modules/auth/controllers/auth.controller.ts` (límite estricto).
- `src/common/`: error nuevo en `common.errors.ts`, guard y decorator nuevos.
- `test/integration/`: límites altos por defecto en `test-env.ts` y un test nuevo para el `429`, los headers y CORS.
- `.env.example`, `docs/architecture.md`.
- Contrato de la API: respuesta `429` nueva y headers nuevos. Sin cambios de base de datos.
