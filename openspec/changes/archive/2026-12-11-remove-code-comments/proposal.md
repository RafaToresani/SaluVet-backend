# Proposal

Ticket: [#58](https://github.com/RafaToresani/SaluVet-backend/issues/58) · Rama: `chore-58/remove-code-comments`

## Why

`docs/conventions.md` prohíbe los comentarios y el código comentado, pero ninguna regla de lint lo hace cumplir y el código tiene unos 90. Sin enforcement, el CI no frena los comentarios nuevos.

## What Changes

- Agregar en `eslint.config.mjs` una regla local, sin dependencias nuevas, que reporte en `error` todo comentario de `src/` y `test/`, specs incluidas. Solo se exceptúan las directivas de herramientas: `eslint-disable*`, `eslint-enable`, `@ts-expect-error` y `/// <reference>`. ESLint no trae una regla que cubra todos los comentarios: `no-inline-comments` solo ve los comentarios al final de una línea de código y `no-warning-comments` solo palabras como TODO.
- Borrar los comentarios existentes. La evidencia del ticket nombraba 11; con los comentarios al final de una línea y los de los tests son unos 90:
  - `src/`: cabeceras con la ruta del archivo (5), comentarios explicativos (3), comentarios al final de una línea (`swagger-custom.ts`, `appointments.service.ts`, `auth.module.ts`, `appointmentForCreationDto.dto.ts`) y un JSDoc (`authenticated-request.ts`).
  - Código comentado: el endpoint `register` en `auth.controller.ts:17` y `auth.service.ts:31`. Se borra; git conserva el historial.
  - Specs (`*.spec.ts`): unos 60 comentarios.
  - `test/integration/`: 3 JSDoc en `test-env.ts` y `helpers/test-app.ts`.
- Cuando un comentario aporta información, reemplazarlo por un nombre en vez de solo borrarlo: constantes para las horas en minutos de los specs (`600 // 10:00`), un helper o `describe` con nombre para el congelamiento de `Date`, y nombres de función claros donde había JSDoc.
- Actualizar `docs/conventions.md`: la tabla de lint y la sección "Comentarios" indican que la regla está en `error` y que no hay brecha.

Fuera de alcance: las demás brechas de `docs/conventions.md` (magic strings, imports, barrels) y reactivar el endpoint `register`.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `lint-compliance`: se agrega "Prohibidos los comentarios": un comentario nuevo en `src/` o `test/` hace fallar el lint, salvo las directivas de herramientas.
- `code-conventions`: "Reglas prohibidas" decía que ninguna regla de lint hace cumplir la prohibición de comentarios; pasa a reflejar el enforcement en `error`.

## Impact

- Código: `eslint.config.mjs`; unos 20 archivos de `src/` y `test/`, entre ellos `auth.controller.ts` y `auth.service.ts`, de donde se borra el código comentado.
- Docs: `docs/conventions.md`.
- Comportamiento: ninguno. Solo se borran comentarios y se renombra dentro de los specs. Sin cambios de API, dependencias ni CI. El CI pasa a fallar ante un comentario nuevo.
