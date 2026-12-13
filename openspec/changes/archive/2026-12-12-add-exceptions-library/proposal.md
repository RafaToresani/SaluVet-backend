# Proposal

## Why

Los mensajes de error están escritos a mano en cada `throw` (98, con muchos repetidos), mezclan español e inglés y son lo único que identifica un error. Un frontend no puede traducirlos sin comparar textos (#59). Todavía no hay frontend, así que el contrato puede cambiar sin romper consumidores.

## What Changes

- Toda respuesta de error lleva un `code` estable y un `message` en inglés. La API no traduce.
- Los errores se declaran una sola vez (código, status y mensaje) en el módulo dueño.
- Los valores variables de un mensaje (un día, un id, un rol) van además en `params`.
- **BREAKING**: los errores de validación responden `code: VALIDATION_ERROR`, con `message` como texto y el detalle por campo en `errors`. Hoy `message` es una lista.
- **BREAKING**: los mensajes pasan de español a inglés, incluido el `message` de las respuestas exitosas. Se eliminan los mensajes propios de los DTOs.
- Los errores que no lanza el código de la app (token inválido, ruta inexistente, fallo inesperado) también llevan `code`.
- El lint rechaza las excepciones HTTP genéricas de NestJS en `src/`.
- Los status HTTP no cambian.

Fuera de alcance:
- corregir status dudosos, como el `401` de "veterinario no autorizado" (auditoría de manejo de errores de la épica);
- la forma del envelope y su documentación en Swagger (#69).

## Capabilities

### New Capabilities
- `api-errors`: contrato de las respuestas de error (código, mensaje, parámetros y detalle de validación).

### Modified Capabilities
- `code-conventions`: los mensajes inline dejan de ser una brecha y pasan a estar prohibidos.
- `lint-compliance`: regla nueva contra las excepciones HTTP genéricas.
- `auth-test-suite`: los rechazos de `login` se verifican por código.
- `pets-test-suite`: el error de mascota duplicada se verifica por código.

## Impact

- `src/common/`: excepción propia, filtro, validación y mensaje de éxito.
- `src/modules/*`: un archivo de errores por módulo y todos los `throw`.
- Specs de Jest que comparan textos o tipos de excepción.
- `eslint.config.mjs`, `docs/conventions.md`, `docs/architecture.md`, `AGENTS.md`.
- Sin dependencias nuevas ni cambios de base de datos.
