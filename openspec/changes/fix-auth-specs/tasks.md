# Tasks

Línea base en `main`: `npx jest src/modules/auth` = 2 tests fallan · `npm test` = 272 pasan / 3 fallan.

## 1. Mocks y specs de Auth

- [x] 1.1 Crear `test/mocks/auth/auth.service.mock.ts` (`login`) y `test/mocks/auth/jwt.service.mock.ts` (`sign`). Verificar que los archivos existen y que `npm run build` sigue en OK.
- [x] 1.2 Proveer `UsersService` (`usersServiceMock`) y `JwtService` en `auth.service.spec.ts`, con `jest.resetAllMocks()` en `beforeEach`. Verificar que `npx jest src/modules/auth/services` pasa.
- [x] 1.3 Proveer `AuthService` (`authServiceMock`) en `auth.controller.spec.ts`, con `jest.resetAllMocks()` en `beforeEach`. Verificar que `npx jest src/modules/auth/controllers` pasa.

## 2. Verificación final

- [x] 2.1 Verificar que `npm test` queda en 274 pasan / 1 falla (solo Pets, #33), que `npm run lint:check` y `npm run build` siguen en 0, y que el diff solo contiene `*.spec.ts` y `test/mocks/`.
- [ ] 2.2 Abrir el pull request y verificar en Actions que las suites de Auth pasan.

## Workflow follow-up

- Archivar el change `fix-auth-specs` cuando el CI esté en verde y cerrar #32.
