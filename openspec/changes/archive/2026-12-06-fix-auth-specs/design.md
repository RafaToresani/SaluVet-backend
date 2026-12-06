# Design

## Context

- `AuthService` inyecta `UsersService` y `JwtService`; `AuthController` inyecta `AuthService`.
- Los specs actuales usan el esqueleto que genera Nest (`providers: [AuthService]`), sin dependencias.
- Convención del repo: mocks en `test/mocks/<área>/<nombre>.mock.ts` con `jest.fn()` por método, y `{ provide: X, useValue: xMock }` en el módulo de test. `usersServiceMock` ya existe (`test/mocks/users/users.service.mock.ts`).

Motivación y alcance: ver `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Que los dos `should be defined` pasen, aislando las dependencias con mocks reutilizables.

**Non-Goals:**
- Tests de comportamiento de `login` y `generateToken`; tocar código de producción.

## Decisions

1. **Mocks con `useValue`, como el resto del repo.** *Alternativa:* importar `UsersModule` y `JwtModule` reales; descartada porque arrastra Prisma, configuración y variables de entorno a un test unitario.
2. **Mocks en `test/mocks/auth/`:** `authServiceMock` (`login`) y `jwtServiceMock` (`sign`), uno por archivo, igual que los demás. Solo los métodos que el código usa hoy.
3. **`jest.resetAllMocks()` en `beforeEach`**, como en `owners.controller.spec.ts`, para que los mocks no compartan estado entre tests.
4. **Nada más que `should be defined`.** Es lo que pide el ticket; los tests de comportamiento se sugieren aparte para no ampliar el alcance.

## Risks / Trade-offs

- **Cobertura nula de `login`:** el spec seguirá siendo una verificación mínima → queda como sugerencia para un ticket `[TEST]`.
- **Un mock que no refleja la firma real** puede ocultar cambios futuros → el mock cubre solo lo que el código llama hoy, y `build` tipa los `useValue` al usarlos.
