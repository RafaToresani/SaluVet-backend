# Design

## Context

CI usa `node-version: 22` escrito en el workflow; local corre Node 24.22.1; `package.json` no tiene `engines` y `@types/node` es `^22.10.7`. Dependencias relevantes: Nest 11, Prisma 6, Jest 29, TypeScript 5.7. Ver proposal.md para la motivación.

## Goals / Non-Goals

**Goals:**
- Una sola fuente de verdad de la versión de Node, leída por local, CI y (más adelante) el Dockerfile.

**Non-Goals:**
- Probar varias versiones en paralelo ni forzar la versión con `engine-strict`.

## Decisions

- **Node 24 y no 22.** Node 24 es LTS activo y Node 22 entra en fin de vida en abril de 2027 (fechas del calendario de releases de Node; confirmar en nodejs.org/en/about/previous-releases al implementar). Local ya corre 24 y toda la validación (lint, build, 275 tests) pasa ahí. Alternativa: quedarse en 22 y bajar local; descartada porque obliga a migrar de nuevo en pocos meses.
- **`.nvmrc` con `24` como fuente única, y el CI con `node-version-file: .nvmrc`.** Evita que el workflow y el repo diverjan. Alternativa: duplicar el número en el workflow; descartada por el problema original.
- **`engines.node` como `>=24 <25`.** Acepta cualquier 24.x y avisa en otras mayores. Sin `engine-strict`: solo advertencia, para no romper instalaciones locales.
- **`@types/node` a `^24`.** Los tipos deben coincidir con el runtime; se espera que `build` no requiera otros cambios (verificar).

## Risks / Trade-offs

- [Un paquete no soporta Node 24 en el runner] → el run del PR lo detecta; local ya pasa con 24.
- [`@types/node@24` rompe la compilación] → se verifica con `npm run build` antes de abrir el PR.
- [Quien use Node 22 recibe un warning] → aceptado; `.nvmrc` indica qué usar.
