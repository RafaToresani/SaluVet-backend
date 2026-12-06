# Tasks

Línea base en `main`: `npx jest src/modules/pets/services` = 1 test falla · `npm test` = 272 pasan / 3 fallan (2 de Auth, que corrige #32, y 1 de Pets).

## 1. Spec de Pets

- [x] 1.1 Cambiar el texto esperado en `pets.service.spec.ts:34` a "El dueño ya tiene una mascota con ese nombre". Verificar que `npx jest src/modules/pets/services` pasa completo y que el texto coincide con `pets.service.ts` y `pets.controller.spec.ts` (`grep`).

## 2. Verificación final

- [x] 2.1 Verificar que `npm test` queda sin fallos de Pets (273 pasan / 2 fallan sobre `main` actual; 275 pasan / 0 fallan con #32 mergeado), que `npm run lint:check` y `npm run build` siguen en 0, y que el diff solo contiene `pets.service.spec.ts` y `openspec/`.
- [x] 2.2 Abrir el pull request y verificar en Actions que la suite de Pets pasa.

## Workflow follow-up

- Archivar el change `fix-pets-spec-message` cuando el CI esté en verde y cerrar #33.
