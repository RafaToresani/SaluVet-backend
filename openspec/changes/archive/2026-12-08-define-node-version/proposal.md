# Proposal

Ticket: [#36](https://github.com/RafaToresani/SaluVet-backend/issues/36) · Rama: `spike-36/define-node-version`

## Why

El CI corre en Node 22, el desarrollo local en Node 24 y `package.json` no declara `engines`. La versión de Node no está definida en ningún lugar del repo, así que local y CI pueden divergir sin que nadie lo note.

## What Changes

- Decisión del spike: **Node 24** (LTS activo). Verificado en local con Node 24.22.1: `lint:check`, `build` y los 275 tests pasan.
- Declarar la versión en un solo lugar: `.nvmrc` con `24`, y `engines.node` en `package.json`.
- El CI deja de tener la versión escrita a mano: `actions/setup-node` lee `.nvmrc` (`node-version-file`).
- Alinear `@types/node` a `^24` (hoy `^22.10.7`).
- Actualizar `README.md`, que dice "Node 22".

Fuera de alcance: matriz de versiones en el CI, `.npmrc` con `engine-strict`, Dockerfile (change `add-dockerfile`, que deberá usar la misma versión), actualizar otras dependencias.

## Capabilities

### New Capabilities
- `node-runtime`: versión de Node soportada por el proyecto, declarada una sola vez y respetada por desarrollo local y CI.

### Modified Capabilities
- `ci-pipeline`: el pipeline usa la versión de Node declarada por el proyecto.

## Impact

- Archivos: `.nvmrc` (nuevo), `package.json` (`engines`, `@types/node`), `package-lock.json`, `.github/workflows/ci.yml`, `README.md`.
- Cambia la versión del CI de 22 a 24. Riesgo bajo: ya está verificado en local.
- Quien tenga Node 22 verá un warning de `npm` por `engines` (no falla la instalación sin `engine-strict`).
