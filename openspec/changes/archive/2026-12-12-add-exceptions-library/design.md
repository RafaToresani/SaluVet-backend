# Design

## Context

Los services lanzan las excepciones de NestJS con texto literal; `HttpExceptionFilter` arma la respuesta y `ValidationPipe` devuelve los mensajes de class-validator como lista. Ver `proposal.md`. `src/common/` no puede importar de `src/modules/`.

## Goals / Non-Goals

**Goals:** un código por error, declarado en un solo lugar; validación traducible; sin dependencias nuevas.

**Non-Goals:** ver "Fuera de alcance" en `proposal.md`.

## Decisions

### Definiciones por módulo, sin registro global
Cada módulo declara sus errores en `src/modules/<módulo>/errors/<módulo>.errors.ts` como constantes `{ code, status, message }`. Se lanzan con `throw new AppException(UserErrors.NOT_FOUND)`, donde `AppException` (en `src/common/errors/`) extiende `HttpException`.

`message` puede ser una función de los `params`, para los casos con valores variables.

Alternativa: un enum global más un mapa de definiciones registrado al arrancar. Se descarta: pone el dominio en `common`, necesita estado global y solo se justifica con varios servicios.

### Errores compartidos entre módulos
Un error vive en el módulo dueño del recurso (`USER_NOT_FOUND` en `users`) y los demás importan esa constante. `docs/architecture.md` se actualiza para permitir ese import, porque son datos sin dependencias. `VET_NOT_FOUND` y "el usuario no es veterinario" van en `users`.

### Un código por concepto, status conservado
Hay casos con el mismo significado y distinto status (servicio o mascota inexistente: `400` en unos endpoints, `404` en otros). Comparten `code` con dos definiciones que difieren en `status`. Unificar el status es de la auditoría de manejo de errores.

### Validación
Un `exceptionFactory` en `ValidationPipe` convierte los `ValidationError` en `errors`:
- recorre los anidados y arma la ruta (`services.0.serviceId`);
- si el valor falta, deja solo `REQUIRED` para ese campo;
- mapea cada constraint a un código (`maxLength` → `MAX_LENGTH`, `isEmail` → `INVALID_FORMAT`, `whitelistValidation` → `UNKNOWN_FIELD`), con `INVALID_VALUE` por defecto;
- lee los límites con `getMetadataStorage()` de class-validator, porque el error no los trae.

El `message` de cada elemento es el texto por defecto de class-validator, ya en inglés. Alternativa: un `context` con el código en cada decorador; se descarta porque habría que repetirlo en unos 180.

### Errores sin `AppException`
El filtro asigna el `code` por status (`UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`, `INTERNAL_ERROR`). Cubre Passport, rutas inexistentes, JSON mal formado y errores no controlados.

### Forma de la respuesta
Se agregan `code`, `params` (opcional) y `errors` (solo validación) a la forma actual. El resto del envelope se decide en #69.

### Enforcement
`no-restricted-imports` ya está configurada: se le suma una entrada `paths` para `@nestjs/common` con `importNames` de las excepciones con nombre. `HttpException` queda permitida para la base y el filtro. Los specs usan las mismas reglas.

## Risks / Trade-offs

- [`AppException` no es `instanceof NotFoundException`] → los 25 asserts que comparan el tipo pasan a comparar `code` y status.
- [Se cambia un texto o un status sin querer al migrar 98 `throw`] → migrar por módulo, con sus specs, y revisar el status de cada definición contra el original.
- [La metadata de class-validator es API poco documentada] → cubrir los límites con tests.
- [Renombrar un código rompe a quien lo consuma] → los códigos se revisan en este PR, antes de que exista un frontend.
