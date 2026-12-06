# Proposal

Ticket: [#35](https://github.com/RafaToresani/SaluVet-backend/issues/35) · Rama: `chore-35/fix-lint-errors`

## Why

`npm run lint:check` termina con 1396 errores y 11 warnings, y deja el CI en rojo en su primer paso. Como el lint corta el pipeline, `build` y `test` ni se ejecutan, y los fallos de tests (#32 a #34) quedan ocultos.

## What Changes

Medido con `npm run lint:check` sobre `main` (1407 problemas):

- **1276 de `prettier/prettier`** (espacios, indentación, `;`): se corrigen con el formateo automático, en un commit aparte.
- **131 de reglas de `typescript-eslint`**, en 24 archivos de `src/` (74) y 8 de specs/mocks (57):
  - `no-unused-vars` (37): quitar imports y variables sin uso.
  - `no-unsafe-assignment`/`member-access`/`argument`/`call`/`return` (82): tipar lo que hoy es `any` (por ejemplo el `request` de guards, interceptors y decorators).
  - `require-await` (6), `unbound-method` (4), `no-floating-promises` (1) y `no-unnecessary-type-assertion` (1).
- **Sin cambios de comportamiento.** No se tocan `eslint.config.mjs`, reglas ni severidades; no se agregan `eslint-disable`.

Fuera de alcance: arreglar tests rotos (#32, #33, #34), versión de Node (#36), cambiar las reglas del lint.

## Capabilities

### New Capabilities
- `lint-compliance`: el código fuente y los tests cumplen las reglas de lint del proyecto, de modo que `lint:check` termina sin errores ni warnings.

### Modified Capabilities
<!-- Ninguna. `ci-pipeline` todavía no está archivada en las specs principales. -->

## Impact

- Archivos: formateo en todo `src/`, `test/` y config (diff grande y solo de formato, en commit aparte); cambios de tipos en 24 archivos de `src/` y 8 de specs/mocks.
- Puede haber conflictos con #32 (specs de Auth), #33 (spec de Pets) y #34 (specs de Schedule/Appointments), que tocan algunos de los mismos specs. Conviene cerrar este ticket primero.
- Dependencia nueva: `@types/passport-jwt` (devDependency).
- **Orden:** #34 va antes que el cierre de #35, porque esos specs no compilan y el lint no puede quedar limpio sin arreglarlos.
- Relacionado: [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27) (CI). Al cerrar este, el CI pasa del lint al build y a los tests.
