# Tasks

Línea base: `lint:check` = 1407 problemas · `build` OK · `test` = 203 pasan / 3 fallan / 2 suites no compilan.

## 1. Formateo automático

- [x] 1.1 Aplicar `eslint --fix` sobre todo el glob de lint y commitearlo aparte. Verificar que `npm run lint:check` baja a ~130 problemas, todos de `typescript-eslint`, y que `build` y `test` dan el mismo resultado que la línea base.

## 2. Código sin uso (`no-unused-vars`, 37)

- [x] 2.1 Quitar imports y variables sin uso en `src/` (controllers, services, DTOs, `logger.interceptor.ts`). Verificar que `lint:check` ya no reporta `no-unused-vars` y que `build` y `test` siguen igual.

## 3. Request tipado en `src/common` (`no-unsafe-*`)

- [x] 3.1 Crear un tipo para el request autenticado y usarlo en `user-id.decorator.ts`, `roles.guard.ts`, `http-exception.filter.ts`, `logger.interceptor.ts` y `response.interceptor.ts`. Verificar que `lint:check` no reporta `no-unsafe-*` en `src/common/` y que `build` y los tests de esos módulos pasan.

## 4. Auth

- [ ] 4.1 Corregir `jwt.strategy.ts`, `auth.service.ts` y `auth.module.ts` (`no-unsafe-*`, `require-await`), comparando contra el payload real del JWT. Verificar con `lint:check` limpio en esos archivos, `build` OK y sin regresiones en los tests de auth (los 2 que ya fallan por #32 siguen igual).

## 5. Resto de `src/`

- [ ] 5.1 Corregir `main.ts` (`void bootstrap()` y tipos), `app.module.ts`, `users.service.ts`, `pets.service.ts` y `appointments.service.ts` (`no-unnecessary-type-assertion`). Verificar que `lint:check` queda limpio en `src/`, y `build` y `test` sin regresiones.

## 6. Specs y mocks

- [ ] 6.1 Corregir los 57 problemas de specs y mocks (`unbound-method`, `no-unsafe-*`, `no-unused-vars`) sin cambiar la intención de los tests. Verificar que `npm run lint:check` termina con código cero y sin warnings, y que `npm test` mantiene los 203 tests pasando.

## 7. Verificación final

- [ ] 7.1 Verificar que `eslint.config.mjs` no cambió, que no se agregó ningún `eslint-disable` (`git diff main -- . | grep eslint-disable`) y que `git log` muestra el formateo en su propio commit.
- [ ] 7.2 Abrir el pull request y verificar en Actions que el paso de lint pasa en verde y que `build` y `test` ya corren (y fallan, si corresponde, solo por #32, #33 y #34).

## Workflow follow-up

- Archivar el change `fix-lint-errors` cuando el CI llegue a verde y cerrar #35.
