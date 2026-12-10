# Tasks

## 1. Corregir los any

- [x] 1.1 `logger.interceptor.ts`: cambiar `Observable<any>` por `Observable<unknown>`. Verificar con `npm run build`.
- [x] 1.2 `response.interceptor.ts`: borrar la interfaz local `ApiResponse`, importar la de `../interfaces/api.response` (import relativo) y tipar el retorno `Observable<ApiResponse<unknown>>`. Verificar con `npm run build`.
- [x] 1.3 `schedule-config.service.spec.ts:227`: reemplazar `service as any` por un cast a `unknown as { validateDayUpdate: () => void }`. Verificar que `npm test -- schedule-config` pasa igual que antes.

## 2. Corregir las non-null assertions

- [x] 2.1 `app.module.ts:58-60`: reemplazar `configService.get('superAdmin.*')!` por `configService.getOrThrow<string>(...)`. Verificar con `npm run build`.
- [x] 2.2 `schedule-config.service.ts:62`: reemplazar `findUnique` + `!` por `findUniqueOrThrow` dentro de la transacción y actualizar el `txMock` de su spec. Verificar que `npm test -- schedule-config` pasa.
- [x] 2.3 `clinical-services.service.ts:58`: correr el chequeo de nombre duplicado solo si viene `name`, y agregar un test unitario de update sin `name` que verifique que no se busca por nombre. Verificar que `npm test -- clinical-services` pasa.
- [x] 2.4 Confirmar el bug contra la base de test: con el código anterior, `findUnique({ where: { name: undefined } })` es rechazado por Prisma. Verificar el error con la base de `docker-compose.test.yml` levantada.

## 3. Activar las reglas

- [x] 3.1 En `eslint.config.mjs`, poner `@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion` en `error`, sin overrides. Verificar que `npm run lint:check` termina en cero, sin errores nuevos.
- [x] 3.2 Probar el sensor: agregar un `any` y un `!` temporales, confirmar que `npm run lint:check` falla con las dos reglas y revertirlos. Verificar que `git diff` no los deja.
- [x] 3.3 Actualizar `docs/conventions.md`: en la tabla, las dos reglas en `error`, y en `any` y `!`, enforcement `error` y brecha "ninguna". Verificar que no quedan menciones a `#56` como pendiente (`grep -n "56" docs/conventions.md`).

## 4. Validar

- [x] 4.1 `openspec validate enforce-no-any-and-non-null --strict`.
- [x] 4.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test`, y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [x] 4.3 `grep -rn "eslint-disable" src test` no muestra nada agregado por el cambio.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #56 quedó cerrado.
- Sugerencia aparte (sin crear ticket): evaluar `noImplicitAny: true` en `tsconfig.json`.
