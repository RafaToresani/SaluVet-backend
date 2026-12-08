# Tasks

## 1. Declarar la versión

- [x] 1.1 Crear `.nvmrc` con `24` y verificar que `cat .nvmrc` muestra `24` con fin de línea LF.
- [x] 1.2 Agregar `engines.node` (`>=24 <25`) en `package.json` y verificar con `npm pkg get engines`.
- [x] 1.3 Actualizar `@types/node` a `^24` (`npm install -D @types/node@^24`) y verificar que `npm run build` y `npm test` pasan y que el lockfile solo cambia lo esperado (`git diff --stat package-lock.json`).

## 2. CI

- [x] 2.1 En `.github/workflows/ci.yml`, reemplazar `node-version: 22` por `node-version-file: .nvmrc` y verificar con `grep` que no queda ningún número de versión fijo.
- [ ] 2.2 Abrir el pull request y verificar en Actions que `setup-node` instala Node 24 y que lint, build y tests pasan.

## 3. Documentación

- [x] 3.1 Actualizar `README.md` (sección de CI "en Node 22" y requisito de Node) para indicar Node 24 y `.nvmrc`. Verificar con `grep -n "Node" README.md` que no queda ninguna mención a 22.

## Workflow follow-up

- Archivar el change (`define-node-version`) con el CI en verde y cerrar #36.
- El change `add-dockerfile` deberá usar la versión de `.nvmrc`.
