# Proposal

Ticket: [#56](https://github.com/RafaToresani/SaluVet-backend/issues/56) · Rama: `chore-56/enforce-no-any-and-non-null`

## Why

`docs/conventions.md` (#52) prohíbe `any` y las non-null assertions (`!`), pero el lint no las hace cumplir: `no-explicit-any` está en `off` y `no-non-null-assertion` no está activa. Sin enforcement, el código nuevo puede romperlas y el CI no lo frena.

## What Changes

- Activar en `eslint.config.mjs`, en `error` y para todo el proyecto (sin excepción para specs), `@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion`.
- Corregir los 3 `any` existentes sin cambiar comportamiento:
  - `logger.interceptor.ts:15`: `Observable<any>` pasa a `Observable<unknown>`.
  - `response.interceptor.ts:10`: se borra la interfaz local `ApiResponse<T = any>`, duplicada de `src/common/interfaces/api.response.ts`, y se usa la compartida (`Observable<ApiResponse<unknown>>`).
  - `schedule-config.service.spec.ts:227`: `service as any` pasa a un cast tipado que expone solo `validateDayUpdate`.
- Actualizar `docs/conventions.md`: la tabla de lint y las reglas `any` y `!` indican enforcement en `error` y sin brecha.
- Actualizar las specs que fijaban el estado anterior (ver Capabilities).

Fuera de alcance: `noImplicitAny: false` en `tsconfig.json`, las reglas en `warn` (`no-floating-promises`, `no-unsafe-argument`) y el resto de las brechas de `docs/conventions.md` (magic strings, comentarios, imports, barrels).

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `lint-compliance`: se elimina "Reglas de lint intactas", que exigía que la config de ESLint no cambiara respecto de `main`. Se reemplaza por "Reglas de lint sin relajar" (se pueden endurecer reglas, nunca relajarlas) y se agrega "Prohibidos any y non-null assertions" (`any` y `!` fallan el lint).
- `code-conventions`: "Reglas prohibidas" decía que `no-explicit-any` está en `off`; pasa a reflejar el enforcement en `error`. Se elimina "Sin cambios fuera de la documentación", que era una restricción de alcance del cambio `define-code-conventions` y no un comportamiento durable.

## Impact

- Código: `eslint.config.mjs`, `src/common/interceptors/logger.interceptor.ts`, `src/common/interceptors/response.interceptor.ts`, `src/modules/schedule/services/schedule-config.service.spec.ts`.
- Docs: `docs/conventions.md`.
- Sin cambios de comportamiento, API, dependencias ni CI. El CI pasa a fallar ante un `any` o `!` nuevo.
