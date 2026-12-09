# Proposal

Ticket: [#44](https://github.com/RafaToresani/SaluVet-backend/issues/44) · Rama: `test-44/add-auth-tests`

## Why

Los specs de Auth solo verifican `should be defined`, así que `AuthService.login` (lo más sensible de seguridad) y `generateToken` no tienen ningún test. Un cambio que rompa la validación de credenciales no lo detecta el CI.

## What Changes

- `auth.service.spec.ts`: tests de `login` (usuario inexistente, usuario inactivo, contraseña inválida, login válido) y de `generateToken`. `bcrypt.compare` se mockea con `jest.spyOn`, como en `users.service.spec.ts`.
- `auth.controller.spec.ts`: tests de `login` (delega en `AuthService` y propaga sus errores).
- Se reutilizan `usersServiceMock`, `jwtServiceMock`, `authServiceMock` y los usuarios de `test/mocks/users/users.mock.ts`. Si falta algún mock de usuario inactivo, se agrega ahí.
- Sin cambios en código de producción.

Fuera de alcance: nuevos integration tests de login (usuario inexistente/inactivo, contenido del JWT). Se anota como sugerencia aparte.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `auth-test-suite`: se agregan requirements de cobertura de comportamiento para `AuthService.login`, `AuthService.generateToken` y `AuthController.login`.

## Impact

- Archivos: `src/modules/auth/services/auth.service.spec.ts`, `src/modules/auth/controllers/auth.controller.spec.ts` y, si hace falta, `test/mocks/users/users.mock.ts`.
- Sin efecto en producción ni en dependencias. El CI corre estos tests sin DB.
- Relacionado: `auth-login.int-spec.ts` ya cubre el camino feliz y la contraseña incorrecta contra la DB real.
