# Tasks

## 1. Corregir los any

- [ ] 1.1 `logger.interceptor.ts`: cambiar `Observable<any>` por `Observable<unknown>`. Verificar con `npm run build`.
- [ ] 1.2 `response.interceptor.ts`: borrar la interfaz local `ApiResponse`, importar la de `../interfaces/api.response` (import relativo) y tipar el retorno `Observable<ApiResponse<unknown>>`. Verificar con `npm run build`.
- [ ] 1.3 `schedule-config.service.spec.ts:227`: reemplazar `service as any` por un cast a `unknown as { validateDayUpdate: (...) => void }`. Verificar que `npm test -- schedule-config` pasa igual que antes.

## 2. Activar las reglas

- [ ] 2.1 En `eslint.config.mjs`, poner `@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion` en `error`, sin overrides. Verificar que `npm run lint:check` termina en cero, sin errores nuevos.
- [ ] 2.2 Probar el sensor: agregar un `any` y un `!` temporales, confirmar que `npm run lint:check` falla con las dos reglas y revertirlos. Verificar que `git diff` no los deja.
- [ ] 2.3 Actualizar `docs/conventions.md`: en la tabla, las dos reglas en `error`, y en `any` y `!`, enforcement `error` y brecha "ninguna". Verificar que no quedan menciones a `#56` como pendiente (`grep -n "56" docs/conventions.md`).

## 3. Validar

- [ ] 3.1 `openspec validate enforce-no-any-and-non-null --strict`.
- [ ] 3.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test`, y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [ ] 3.3 `grep -rn "eslint-disable" src test` no muestra nada agregado por el cambio.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #56 quedó cerrado.
- Sugerencia aparte (sin crear ticket): evaluar `noImplicitAny: true` en `tsconfig.json`.
