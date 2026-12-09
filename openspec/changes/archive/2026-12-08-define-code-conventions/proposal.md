# Proposal

Ticket: [#52](https://github.com/RafaToresani/SaluVet-backend/issues/52) · Rama: `docs-52/define-code-conventions`

## Why

Las reglas de código (tipos, magic strings, barrels) no están escritas, así que cada sesión de un agente las interpreta distinto. Además, algunas reglas no las hace cumplir el lint (`no-explicit-any` está en `off`), y esa brecha hoy no está documentada.

## What Changes

- Crear `docs/conventions.md`, en español, con cuatro reglas **prohibidas** y una de imports. Cada regla dice qué hace cumplir el lint y cuál es la brecha con el código actual, para limpiar de a poco:
  - **`any`:** prohibido. Sin enforcement (`no-explicit-any` en `off`). Brecha: 2 en `src/` y 1 en specs.
  - **Magic strings:** prohibidas. Sin enforcement. Los valores de dominio ya cumplen (enums de `generated/prisma`). Brecha: mensajes de excepción inline y repetidos (`'Usuario no encontrado'` x8) y defaults repetidos (`size ?? 10`). El camino para los mensajes es una librería de excepciones con traducciones (ticket aparte).
  - **Non-null assertions (`!`):** prohibidas. Sin enforcement (`no-non-null-assertion` no está en `recommendedTypeChecked`). Brecha: ninguna detectada en `src/`.
  - **Comentarios:** prohibidos. Sin enforcement. Brecha: 11 sitios en `src/` (cabeceras con la ruta del archivo y 3 comentarios explicativos).
  - **Barrels:** la regla objetivo es un `index.ts` por subcarpeta de feature (`dtos`, `controllers`, `services`), importado por la carpeta (`src/modules/<módulo>/dtos`). Hoy no existe ninguno: queda como regla objetivo, sin cumplir, y su adopción es un refactor aparte.
  - **Imports:** siempre relativos (`./x`, `../x`), nunca el alias `src/...`. Sin enforcement. Brecha: 32 archivos de `src/` usan el alias, sobre todo `common/mappers` y los imports entre módulos.
- Agregar a `AGENTS.md` el enlace a `docs/conventions.md` con su "leer cuando...", sin superar 100 líneas.

Fuera de alcance: activar reglas de ESLint, limpiar `any`, literales, comentarios o crear barrels, la librería de excepciones, la migración a clean architecture, cambios en `src/` o en `eslint.config.mjs`, y `docs/architecture.md` (#53). Los tickets de seguimiento se proponen aparte y no se crean sin "creá".

## Capabilities

### New Capabilities
- `code-conventions`: documento de reglas de código del proyecto en `docs/conventions.md`, enlazado desde `AGENTS.md`.

### Modified Capabilities
<!-- Ninguna en `openspec/specs/`. El tope de 100 líneas de `AGENTS.md` vive en `agent-guide`, que sigue en el cambio `add-agents-md` (aún no archivado en main); aquí solo se respeta. -->

## Impact

- Archivos: `docs/conventions.md` (nuevo), `AGENTS.md` (una línea en Referencias).
- Sin cambios en código, dependencias, lint ni CI.
- Riesgo: el documento describe el estado actual y puede quedar desactualizado; las cifras (p. ej. cantidad de `any`) se citan con archivo y línea, no como totales.
