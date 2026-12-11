# Proposal

Ticket: [#57](https://github.com/RafaToresani/SaluVet-backend/issues/57) · Rama: `chore-57/enforce-relative-imports`

## Why

`docs/conventions.md` exige imports relativos, pero el código mezcla rutas relativas con tres aliases que resuelve `baseUrl: "./"` de `tsconfig.json`, y ningún lint lo controla. Mezclar estilos hace que cada sesión elija distinto, y el build depende de que Nest CLI reescriba los aliases al compilar.

## What Changes

- Migrar a rutas relativas los tres aliases. El ticket solo nombraba `src/...` (32 archivos):
  - `src/...`: 99 imports en 35 archivos (33 de `src/`, 8 de ellos specs, y 2 mocks de `test/mocks/`).
  - `test/...`: 51 imports en 16 specs de `src/modules/`, que traen los mocks de `test/mocks/`.
  - `generated/...`: 48 archivos importan `generated/prisma`.
- Agregar `no-restricted-imports` en `error` en `eslint.config.mjs`, que rechace los imports que empiezan con `src/`, `test/` o `generated/`.
- Quitar `baseUrl` y `paths` de `tsconfig.json`, para que un alias nuevo tampoco compile.
- Quitar los `moduleNameMapper` de los aliases de la config de Jest en `package.json` y de `test/jest-integration.json`.
- Actualizar `docs/conventions.md`: en la tabla de enforcement, "imports con alias" pasa a `no-restricted-imports` en `error`, y la sección "Imports" queda sin brecha y sin la mención a #57 como pendiente.

Fuera de alcance: barrels (#60) y cualquier reorganización de carpetas.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `code-conventions`: "Imports relativos" decía que no hay enforcement y que 32 archivos usan `src/...`. Pasa a prohibir los tres aliases, con enforcement en `error` y sin brecha.
- `lint-compliance`: se agrega "Prohibidos los imports con alias": un import nuevo de `src/...`, `test/...` o `generated/...` hace fallar el lint.

## Impact

- Código: unos 85 archivos de `src/` y `test/mocks/`, todos con cambios solo en las rutas de import.
- Config: `eslint.config.mjs`, `tsconfig.json`, `package.json` (Jest) y `test/jest-integration.json`.
- Docs: `docs/conventions.md`.
- Comportamiento: ninguno. Sin cambios de API ni dependencias. El CI pasa a fallar ante un import con alias.
