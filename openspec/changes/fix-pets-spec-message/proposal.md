# Proposal

Ticket: [#33](https://github.com/RafaToresani/SaluVet-backend/issues/33) · Rama: `test-33/fix-pets-spec-message`

## Why

`pets.service.spec.ts` espera el mensaje "El dueño ya tiene un mascota con ese nombre" y el servicio devuelve "El dueño ya tiene una mascota con ese nombre". Es el último test que deja el CI en rojo.

## What Changes

Verificado (el ticket lo dejaba como "A VERIFICAR"):

- **El código es el correcto y el test quedó desactualizado.** El commit `f9629da` ("test: pet controller") cambió a propósito el mensaje del servicio de "un mascota" a "una mascota". El spec del controller (`pets.controller.spec.ts:39`) ya usa "una mascota"; solo el spec del servicio conservó el texto viejo (`pets.service.spec.ts:34`).
- Se corrige el texto esperado en `pets.service.spec.ts:34` a "El dueño ya tiene una mascota con ese nombre".
- Sin cambios en código de producción.

Fuera de alcance: completar el test vacío `should return paginated pets with filters` (sin assertions, anotado con `TODO`) y centralizar los mensajes de error en constantes.

## Capabilities

### New Capabilities
- `pets-test-suite`: el spec del servicio de Pets verifica los mensajes de error que el servicio realmente devuelve.

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- Archivo: `src/modules/pets/services/pets.service.spec.ts` (una línea).
- Efecto en CI: el último test rojo pasa a verde; `npm test` queda en 275 pasan / 0 fallan, una vez que #32 esté mergeado (hoy: 274 pasan / 1 falla sobre `main`, más 2 de Auth que arregla #32).
- Sugerencia (fuera de alcance): el mismo texto está duplicado en el servicio, su spec y el spec del controller; una constante compartida evitaría que vuelvan a divergir.
- Relacionado: [#32](https://github.com/RafaToresani/SaluVet-backend/issues/32), [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27).
