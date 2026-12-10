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
- Corregir las 5 non-null assertions que encontró el lint al activar la regla (la evidencia del ticket decía 0: el grep no detectaba `)!` al final de un argumento):
  - `app.module.ts:58-60`: `configService.get('superAdmin.*')!` pasa a `configService.getOrThrow<string>(...)`. Si falta la variable, la app falla al arrancar con un mensaje claro, en vez de intentar crear el superadmin con `undefined`.
  - `schedule-config.service.ts:62`: `findUnique` + `!` del config recién creado en la misma transacción pasa a `findUniqueOrThrow`. Sin cambio de comportamiento.
  - `clinical-services.service.ts:58`: el update buscaba duplicados con `request.name!` aunque `name` es opcional. **Bug fix:** el chequeo de nombre solo corre si viene `name`. Antes, un update sin `name` mandaba a Prisma `findUnique({ where: { name: undefined } })`.
- Actualizar `docs/conventions.md`: la tabla de lint y las reglas `any` y `!` indican enforcement en `error` y sin brecha.
- Actualizar las specs que fijaban el estado anterior (ver Capabilities).

Fuera de alcance: `noImplicitAny: false` en `tsconfig.json`, las reglas en `warn` (`no-floating-promises`, `no-unsafe-argument`) y el resto de las brechas de `docs/conventions.md` (magic strings, comentarios, imports, barrels).

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `lint-compliance`: se modifica "Comportamiento preservado" para admitir el arreglo de un bug que el lint expone, documentado y con test. Se elimina "Reglas de lint intactas", que exigía que la config de ESLint no cambiara respecto de `main`. Se reemplaza por "Reglas de lint sin relajar" (se pueden endurecer reglas, nunca relajarlas) y se agrega "Prohibidos any y non-null assertions" (`any` y `!` fallan el lint).
- `code-conventions`: "Reglas prohibidas" decía que `no-explicit-any` está en `off`; pasa a reflejar el enforcement en `error`. Se elimina "Sin cambios fuera de la documentación", que era una restricción de alcance del cambio `define-code-conventions` y no un comportamiento durable.

## Impact

- Código: `eslint.config.mjs`, `src/common/interceptors/logger.interceptor.ts`, `src/common/interceptors/response.interceptor.ts`, `src/app.module.ts`, `src/modules/schedule/services/schedule-config.service.ts` y su spec, `src/modules/clinical-services/services/clinical-services.service.ts` y su spec.
- Docs: `docs/conventions.md`.
- Comportamiento: un único cambio, el bug fix del update de clinical services sin `name`; y el arranque falla antes si faltan las variables del superadmin. Sin cambios de API, dependencias ni CI. El CI pasa a fallar ante un `any` o `!` nuevo.
