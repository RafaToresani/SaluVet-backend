# Tasks

## 1. Hook y tests

- [x] 1.1 Agregar `roots` de Jest en `package.json` (`<rootDir>` y `<rootDir>/../test/hooks`) y crear `test/hooks/block-push.spec.ts` con un caso por scenario de `push-guard-hook`; verificar que `npm test` lo ejecuta y falla por no existir el hook
- [x] 1.2 Crear `.claude/hooks/block-push.js` portando el de práctica, sin comentarios, con respuesta `ask`, bloqueo en `bypassPermissions` y la detección endurecida; verificar que `npm test` pasa
- [x] 1.3 Registrar el hook en `.claude/settings.json` con matcher `Bash|PowerShell`; verificar en una sesión nueva, con `git push --dry-run` y ambas tools, que en los modos default, accept edits y auto aparece el prompt y que en bypass se bloquea

## 2. Verificación

- [x] 2.1 Correr `npm run lint:check`, `npm run build` y `npm test`, y los tests de integración con Docker

## Workflow follow-up

- Archivar el cambio después de la revisión.
