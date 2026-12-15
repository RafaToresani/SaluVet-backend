# Design

## Context

`LoggingInterceptor` registra con `console.log` después de los guards y antes de que `HttpExceptionFilter` fije el status; el filtro imprime la excepción completa. Ver `proposal.md`.

## Goals / Non-Goals

**Goals:** un registro por request, correlacionado con su error, sin datos sensibles.

**Non-Goals:** ver "Fuera de alcance" en `proposal.md`.

## Decisions

### `nestjs-pino` configurado en `src/config/`
Las opciones están en `src/config/logger.config.ts`. `configureApp` monta `pino-http` con `app.use`, antes del body parser y fuera del prefijo, para que registre todo request; lee el status de la respuesta ya enviada. `LoggerModule` usa ese mismo logger (`useExisting`) para que los logs de la aplicación lleven el ID. `configureApp` llama además a `app.useLogger`, y `main.ts` usa `bufferLogs`. `LoggingInterceptor` se elimina.

Se descartó el middleware propio de `LoggerModule`: corre después del body parser y solo bajo el prefijo, así que no registraba un JSON mal formado ni `/unknown`.

Alternativas: el `ConsoleLogger` de Nest en modo JSON obliga a programar el ID y el registro de requests; `winston`, además, la configuración del formato.

### ID de request
`genReqId` genera un `randomUUID` y lo escribe en `X-Request-Id`. No se reutiliza el del cliente: permitiría inyectar texto o repetir IDs, y no hay un proxy que lo asigne.

### El error va en el registro del request
El filtro deja de escribir por su cuenta. En un `5xx` asigna la excepción a `response.err`, y `pino-http` la incluye en el registro de ese request. El nivel sale del status (`customLogLevel`).

### Campos permitidos, no campos ocultados
Los serializers eligen qué escribir en vez de usar `redact`, así un campo nuevo no se filtra por omisión:
- request: ID, método, ruta sin query string e IP (la que ya se registra hoy);
- respuesta: status;
- error: tipo, código, mensaje y stack. En los errores de Prisma se omite el mensaje, también dentro del stack, y se conservan las líneas `at ...`.

### Destino reemplazable en los tests
`pino` escribe directo al descriptor de `stdout`, así que un spy no lo captura. El destino se provee por DI y los tests de integración lo reemplazan por un stream en memoria.

## Risks / Trade-offs

- [La salida en JSON se lee peor en desarrollo] → se acepta; `pino-pretty` se puede sumar después.
- [El mensaje de un error que no es de Prisma podría contener datos] → se conserva porque sin él no se puede diagnosticar, y los errores propios tienen mensajes fijos.
