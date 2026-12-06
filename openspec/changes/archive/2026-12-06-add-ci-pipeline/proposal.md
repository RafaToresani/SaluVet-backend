# Proposal

Ticket: [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27) · Rama: `chore-27/add-ci-pipeline`

## Why

No hay pipeline de CI: nada valida build, lint ni tests en un runner limpio. Además, `npm run lint` corre con `--fix` y modifica archivos, y no existe un comando que solo reporte. Sin ese sensor, los problemas llegan a `main` sin que nadie los vea.

## What Changes

- Agregar el script `lint:check` en `package.json` (`eslint` sin `--fix`). `lint` queda igual.
- Agregar el workflow `.github/workflows/ci.yml`: `npm ci`, `prisma generate`, `lint:check`, `build` y `test`, en Node 22.
- Agregar `.gitattributes` con `* text=auto eol=lf` para que lint dé el mismo resultado en Windows y en Linux (hoy `core.autocrlf=true` genera miles de errores de `prettier/prettier` por CRLF).
- **El CI nace en rojo, a propósito.** Hoy fallan `lint:check` (errores reales de `no-unsafe-*` y `no-unused-vars`) y `test` (5 suites). Esos arreglos están fuera de alcance y viven en tickets aparte (ver Impact). No se usa `continue-on-error`.

Fuera de alcance: arreglar tests y lint, definir `engines`/versión de Node, hook pre-commit, tests e2e en CI.

## Capabilities

### New Capabilities
- `ci-pipeline`: validación automática de lint (solo lectura), build y tests unitarios en un runner limpio, sobre cada pull request y cada push a las ramas principales.

### Modified Capabilities
<!-- Ninguna: no hay specs previas. -->

## Impact

- Archivos nuevos: `.github/workflows/ci.yml`, `.gitattributes`. Modificado: `package.json` (un script).
- `.gitattributes` con `eol=lf` puede mostrar cambios de line endings en archivos que hoy están en CRLF en el working tree de Windows. Hay que verificar con `git add --renormalize .` que el repo no tenga CRLF commiteados.
- Dependencias de cierre (el CI queda en verde cuando se cierren): [#32](https://github.com/RafaToresani/SaluVet-backend/issues/32), [#33](https://github.com/RafaToresani/SaluVet-backend/issues/33), [#34](https://github.com/RafaToresani/SaluVet-backend/issues/34) (tests) y [#35](https://github.com/RafaToresani/SaluVet-backend/issues/35) (lint). Relacionado: [#36](https://github.com/RafaToresani/SaluVet-backend/issues/36) (versión de Node).
