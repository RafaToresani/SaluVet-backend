# Proposal

## Why

Los logs son líneas de texto por consola, sin niveles ni forma de unir un request con su error. No registran los rechazos de los guards, anotan `200` o `201` en requests que fallaron y pueden escribir datos personales (#94).

## What Changes

- Los logs salen en JSON con nivel, mediante `nestjs-pino`.
- Cada request tiene un ID, que aparece en sus logs y vuelve en el header `X-Request-Id`.
- Cada request deja un solo registro con su status real, incluidos los que rechaza un guard y las rutas inexistentes.
- Los `5xx` se registran como `error` con stack; los `4xx`, como `warn` sin stack.
- No se escriben bodies, headers, query strings ni datos de consultas de Prisma.
- Nueva variable opcional `LOG_LEVEL`.
- El lint rechaza `console` en `src/`.
- Se quitan `winston` y `nest-winston`, instaladas y sin uso.

Fuera de alcance:
- guardar logs en archivos o enviarlos a un servicio externo;
- auditoría de acciones de usuarios;
- incluir el ID en el body de la respuesta (#69);
- formato legible para desarrollo (`pino-pretty`).

## Capabilities

### New Capabilities
- `request-logging`: qué se registra de cada request y de sus errores, cómo se correlacionan y qué datos quedan fuera.

### Modified Capabilities
- `lint-compliance`: regla nueva contra `console` en `src/`.

## Impact

- Dependencias: entran `nestjs-pino`, `pino-http` y `pino`; salen `winston` y `nest-winston`.
- `src/config/`, `src/app.module.ts`, `src/main.ts`, `test/integration/`.
- `src/common/`: se elimina `LoggingInterceptor` y cambia `HttpExceptionFilter`.
- `clinical-services.service.ts`, `eslint.config.mjs`, `.env.example`.
- `docs/architecture.md`, `docs/conventions.md`.
- El body y el status de las respuestas no cambian. Sin cambios de base de datos.
