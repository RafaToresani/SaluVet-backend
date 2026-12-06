# Tasks

## 1. Line endings

- [x] 1.1 Agregar `.gitattributes` con `* text=auto eol=lf` y verificar que `git ls-files --eol` no muestre archivos de texto con `i/crlf`.
- [x] 1.2 Renormalizar con `git add --renormalize .` en un commit aparte y verificar que el diff solo contenga cambios de line endings (`git diff --cached --ignore-space-at-eol --stat` vacío).

## 2. Script `lint:check`

- [x] 2.1 Agregar `lint:check` en `package.json` (mismo glob que `lint`, sin `--fix`) y verificar que `npm run lint` queda sin cambios.
- [x] 2.2 Verificar que `npm run lint:check` no modifica archivos (`git status --short` igual antes y después) y que ya no reporta errores de `prettier/prettier` por CRLF.

## 3. Workflow de CI

- [x] 3.1 Crear `.github/workflows/ci.yml` con los triggers `pull_request` y `push` a `main`/`develop`, y los pasos: checkout, setup-node 22 con cache npm, `npm ci`, `npx prisma generate`, `npm run lint:check`, `npm run build`, `npm test`. Verificar la sintaxis (por ejemplo, con `actionlint` si está disponible, o revisando el run en Actions).
- [x] 3.2 Verificar que ningún paso usa `continue-on-error` ni `if: always()` (`grep` sobre el workflow).
- [x] 3.3 Abrir el pull request y verificar en Actions que el workflow corre, que `prisma generate` y `build` pasan en el runner, y que `lint:check` y `test` fallan solo por los problemas de #32 a #35 (sin errores de line endings ni de infraestructura).

## 4. Documentación

- [x] 4.1 Documentar en `README.md` los comandos `lint` y `lint:check`, y qué corre el CI. Verificar que los comandos documentados se ejecutan tal cual.

## Workflow follow-up

- Cerrar #32, #33, #34 y #35, y confirmar el CI en verde sobre `main`.
- Archivar el change (`add-ci-pipeline`) cuando el CI esté en verde y cerrar #27.
