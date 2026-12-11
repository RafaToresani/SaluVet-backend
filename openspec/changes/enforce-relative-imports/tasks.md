# Tasks

Línea base de `npm test`: 286 tests en 17 suites, todos en verde.

## 1. Migración de imports

- [x] 1.1 Correr `npm test` y anotar la línea base (tests y suites). Guardar la lista de `require` relativos de `dist/` tras `npm run build`, para compararla después.
- [x] 1.2 Escribir en el scratchpad un script de Node que reescriba a rutas relativas los especificadores `src/...`, `test/...` y `generated/...` de los `.ts` de `src/` y `test/`. Correrlo. Verificar que `grep -rnE "(from|import\(|jest\.mock\() *['\"](src|test|generated)/" src test` no devuelve nada.
- [x] 1.3 Correr `npx prettier --write` sobre los archivos tocados. Verificar con `git diff --stat` que solo cambian archivos de `src/` y `test/mocks/` y que el diff solo toca líneas de import.
- [x] 1.4 Verificar sin tocar la config: `npm run build` (los `require` de `dist/` coinciden con los de 1.1) y `npm test` con la misma línea base.

## 2. Enforcement

- [x] 2.1 En `eslint.config.mjs`, agregar `no-restricted-imports` en `error` con un `pattern` por regex `^(src|test|generated)/` y un mensaje que pida la ruta relativa. Verificar que `npm run lint:check` termina en cero.
- [x] 2.2 Probar el sensor: en un archivo temporal de `src/`, confirmar que `import ... from 'src/...'`, `'generated/prisma'`, `'test/...'` y `export ... from 'src/...'` fallan, y que `'./x'` y `'@nestjs/common'` no. Borrar el archivo y verificar con `git status` que no queda.
- [x] 2.3 Quitar `baseUrl` y `paths` de `tsconfig.json`. Quitar los tres `moduleNameMapper` de la config de Jest en `package.json` y los dos de `test/jest-integration.json`. Verificar con `npm run build`, `npm test` (línea base) y `npm run lint:check`.

## 3. Documentación

- [ ] 3.1 `docs/conventions.md`: en la tabla, "imports con alias" pasa a `no-restricted-imports` en `error`; en "Imports", prohibir `src/...`, `test/...` y `generated/...`, con enforcement en `error` y brecha "ninguna". Verificar con `grep -n "57\|32 archivos" docs/conventions.md` que no quedan menciones a la brecha vieja.

## 4. Validar

- [ ] 4.1 `openspec validate enforce-relative-imports --strict`.
- [ ] 4.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test` (línea base en verde) y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [ ] 4.3 `grep -rn "eslint-disable" src test` no devuelve nada.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #57 quedó cerrado.
- Corregir la evidencia del #57 (32 archivos y solo `src/...`; son 3 aliases en unos 85 archivos) si el usuario lo pide.
