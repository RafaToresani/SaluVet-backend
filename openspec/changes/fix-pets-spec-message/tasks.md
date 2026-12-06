# Tasks

Línea base en `main`: `npx jest src/modules/pets/services` = 1 test falla · `npm test` = 274 pasan / 1 falla.

## 1. Spec de Pets

- [ ] 1.1 Cambiar el texto esperado en `pets.service.spec.ts:34` a "El dueño ya tiene una mascota con ese nombre". Verificar que `npx jest src/modules/pets/services` pasa completo y que el texto coincide con `pets.service.ts` y `pets.controller.spec.ts` (`grep`).

## 2. Verificación final

- [ ] 2.1 Verificar que `npm test` queda sin fallos de Pets (275 pasan si #32 está mergeado; si no, 275 menos los 2 de Auth que corrige #32), que `npm run lint:check` y `npm run build` siguen en 0, y que el diff solo contiene `pets.service.spec.ts` y `openspec/`.
- [ ] 2.2 Abrir el pull request y verificar en Actions que la suite de Pets pasa.

## Workflow follow-up

- Archivar el change `fix-pets-spec-message` cuando el CI esté en verde y cerrar #33.
