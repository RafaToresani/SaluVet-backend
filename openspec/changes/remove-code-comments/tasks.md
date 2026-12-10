# Tasks

Línea base de `npm test`: 286 tests en 17 suites, todos en verde.

## 1. Regla y limpieza de `src/`

- [x] 1.1 En `eslint.config.mjs`, agregar el plugin inline `local` con la regla `no-comments` (recorre `sourceCode.getAllComments()` y exceptúa `eslint-disable*`, `eslint-enable`, `@ts-expect-error` y `/// <reference`) y activarla en `error`. Verificar que `npm run lint:check` falla y lista los comentarios actuales como inventario.
- [x] 1.2 Probar el sensor: en un archivo temporal de `src/`, confirmar que `//`, `/* */` y `/** */` fallan y que `// eslint-disable-next-line` y `// @ts-expect-error` no. Borrar el archivo y verificar que `git status` no lo deja.
- [x] 1.3 Borrar las cabeceras con la ruta (`auth.guard.ts`, `roles.guard.ts`, `response.interceptor.ts`, `swagger-custom.ts`, `jwt.strategy.ts`) y los comentarios explicativos (`http-exception.filter.ts:33`, `schedule-config.service.ts:31` y `:40`). Verificar que `npx eslint` sobre esos archivos no reporta `local/no-comments`.
- [x] 1.4 Borrar los comentarios al final de una línea de `swagger-custom.ts`, `appointments.service.ts:483-489`, `auth.module.ts:9` y `:28` y `appointmentForCreationDto.dto.ts:90`, y el JSDoc de `authenticated-request.ts:4`. Verificar con `npx eslint` sobre esos archivos.
- [x] 1.5 Borrar el código comentado de `register` en `auth.controller.ts` y `auth.service.ts`, y los imports que queden sin uso. Verificar con `npm run build`.
- [x] 1.6 Correr `npx prettier --write` sobre los archivos tocados. Verificar que `npx eslint "src/**/*.ts" --ignore-pattern "**/*.spec.ts"` termina en cero.

## 2. Limpieza de specs y tests de integración

- [x] 2.1 `appointments.service.spec.ts`: pasar las horas en minutos a constantes con nombre, reemplazar el comentario del congelamiento de `Date` por un nombre que lo explique y borrar el resto. Verificar que `npm test -- appointments.service` pasa con la misma cantidad de tests.
- [x] 2.2 `schedule-config.service.spec.ts`: pasar `8 // 8 AM`, `480 // 8 * 60` y similares a valores con nombre o calculados (`8 * 60`). Verificar que `npm test -- schedule-config` pasa.
- [x] 2.3 Borrar los comentarios de `clinical-services`, `medical-records`, `owners`, `pets`, `users.service` y `users.controller` (`*.spec.ts`). Donde un comentario indica qué llamada cubre un `mockResolvedValueOnce`, renombrar el mock si hace falta. Verificar que `npm test` da 286 tests en verde.
- [x] 2.4 `test/integration/test-env.ts` y `helpers/test-app.ts`: borrar los JSDoc y renombrar una función solo si su nombre no alcanza. Verificar con `npm run build` y con `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [x] 2.5 Correr `npx prettier --write` sobre los archivos tocados. Verificar que `npm run lint:check` termina en cero, sin errores ni warnings.

## 3. Documentación

- [x] 3.1 `docs/conventions.md`: en la tabla, la regla de comentarios pasa a `local/no-comments` en `error`; en "Comentarios", enforcement con las directivas exceptuadas y brecha "ninguna". Verificar que no quedan menciones a `#58` como pendiente (`grep -n "58" docs/conventions.md`).

## 4. Validar

- [x] 4.1 `openspec validate remove-code-comments --strict`.
- [x] 4.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test` (286 tests en verde) y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [x] 4.3 `grep -rn "eslint-disable" src test` no devuelve nada.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #58 quedó cerrado.
- Corregir la evidencia del #58 (dice 11 sitios; son unos 90) si el usuario lo pide.
