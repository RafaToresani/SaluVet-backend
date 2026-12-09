# Design

## Context

`AGENTS.md` es la fuente única y enlaza referencias en `docs/`; tiene 84 líneas y el tope es 100. Evidencia verificada en `main`:
- `eslint.config.mjs:30`: `no-explicit-any` en `off`; `no-floating-promises` y `no-unsafe-argument` en `warn`. `tsconfig.json`: `noImplicitAny: false`.
- `any` fuera de specs: 2 (`logger.interceptor.ts:15`, `response.interceptor.ts:10`); en specs, 1 (`schedule-config.service.spec.ts:227`). El ticket decía 1; el conteo real es 2 en `src/`.
- Ningún `index.ts` en `src/`. Imports mixtos: 118 relativos y 83 con `src/...` (fuera de alcance; no se fija regla).
- `!` (non-null assertion): 0 en `src/`; `no-non-null-assertion` no está en `recommendedTypeChecked`. Comentarios: 11 sitios en `src/` (5 cabeceras con la ruta, 3 explicativos, 1 JSDoc, 2 bloques de código comentado).
- Magic strings: los valores de dominio ya van por enums de `generated/prisma`, sin literales. Quedan literales de infraestructura (`ROLES_KEY = 'roles'`, `'asc'`/`'desc'` en consultas Prisma). Mensajes de excepción inline y repetidos (`'Usuario no encontrado'` 8 veces en 4 archivos) y defaults `page ?? 1` / `size ?? 10` repetidos en owners y pets.

## Goals / Non-Goals

**Goals:** documentar lo que el código ya hace, marcar qué hace cumplir el lint y dejar las brechas explícitas.

**Non-Goals:** activar lint, refactorizar `any` o literales, fijar estilo de imports, estructura de carpetas (#53).

## Decisions

- **Reglas objetivo + brecha explícita:** el usuario decidió prohibir `any`, magic strings, `!` y comentarios aunque el código aún no cumpla del todo ni el lint lo haga cumplir. El documento separa "regla" de "estado actual" y la limpieza es gradual, en tickets aparte.
- **Mensajes de excepción:** se tratan como magic strings. No se agregan constantes provisionales: la solución prevista es una librería de excepciones con traducciones (ticket aparte, a proponer).
- **Barrels por subcarpeta en `conventions.md`:** es una regla de cómo se importa. Es un refactor grande y puede cambiar con la migración a clean architecture, por eso queda como regla objetivo sin cumplir. #53 describe carpetas y capas.
- **Imports siempre relativos:** decisión del usuario. El alias `src/...` (`baseUrl` y `paths` de `tsconfig`) queda sin uso previsto pero no se quita de la configuración en este cambio. Brecha: 32 archivos de `src/` lo usan. Los imports entre módulos y desde `common` pasarán a cadenas de `../` más largas; se acepta, y los barrels por subcarpeta (regla objetivo) las acortan.
- **Sin modificar `agent-guide`:** su spec sigue en `add-agents-md` (PR #55 abierto). Solo se respeta el tope y se agrega el enlace.

## Risks / Trade-offs

- El documento puede desactualizarse: se citan archivos y líneas, no totales.
- Enlace en `AGENTS.md`: una línea más (85); si no entra, se mueve texto a la referencia.
