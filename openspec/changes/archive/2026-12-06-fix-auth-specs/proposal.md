# Proposal

Ticket: [#32](https://github.com/RafaToresani/SaluVet-backend/issues/32) · Rama: `test-32/fix-auth-specs`

## Why

Los specs de `AuthService` y `AuthController` fallan en `should be defined`: Nest no puede resolver sus dependencias porque el módulo de test no las provee. Son 2 de los 3 tests que dejan el CI en rojo.

## What Changes

Reproducido con `npx jest src/modules/auth`:

- `auth.service.spec.ts`: `AuthService` necesita `UsersService` y `JwtService`, y el módulo de test solo declara `AuthService`.
- `auth.controller.spec.ts`: `AuthController` necesita `AuthService`, y el módulo de test no lo provee.
- Se proveen mocks con `useValue`, siguiendo la convención del repo (`test/mocks/<área>/...` y `{ provide: X, useValue: xMock }`, como en `owners.controller.spec.ts`):
  - `test/mocks/auth/auth.service.mock.ts` (`login`).
  - `test/mocks/auth/jwt.service.mock.ts` (`sign`).
  - `usersServiceMock` ya existe.
- Sin cambios en código de producción.

Fuera de alcance: agregar tests de comportamiento (`login` con credenciales válidas e inválidas, usuario inactivo, `generateToken`). Se anota como sugerencia aparte.

## Capabilities

### New Capabilities
- `auth-test-suite`: los specs de Auth levantan con sus dependencias reemplazadas por mocks, de modo que la suite corre sin infraestructura real.

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- Archivos: `src/modules/auth/services/auth.service.spec.ts`, `src/modules/auth/controllers/auth.controller.spec.ts` y dos mocks nuevos en `test/mocks/auth/`.
- Efecto en CI: los 3 tests rojos pasan a 1 (queda el de Pets, #33).
- Sugerencia (fuera de alcance): hoy estos specs solo verifican `should be defined`, así que `login` y `generateToken` no tienen cobertura.
- Relacionado: [#33](https://github.com/RafaToresani/SaluVet-backend/issues/33), [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27).
