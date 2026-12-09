# Design

## Context

- `AuthService.login` usa `UsersService.findByEmail`, `bcrypt.compare` y `generateToken`; `generateToken` firma con `JwtService.sign`.
- `AuthController.login` solo delega en `AuthService.login`.
- Los mocks `usersServiceMock` (con `findByEmail`), `jwtServiceMock` (`sign`) y `authServiceMock` (`login`) ya existen en `test/mocks/`. `users.service.spec.ts` ya mockea bcrypt con `jest.spyOn`.
- Los usuarios de `test/mocks/users/users.mock.ts` tienen `isActive: true` y contraseña en texto plano.

Motivación y alcance: ver `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Cubrir las 4 ramas de `login`, `generateToken` y la delegación del controller.

**Non-Goals:**
- Tocar código de producción; nuevos integration tests; probar bcrypt real (ya lo ejercita `auth-login.int-spec.ts`).

## Decisions

1. **`jest.spyOn(bcrypt, 'compare')`**, igual que `users.service.spec.ts`. *Alternativa:* hashear con bcrypt real en el `beforeAll`; descartada por lentitud y por duplicar el integration test.
2. **`generateToken` se testea directo** (es público) y `login` se verifica con un spy sobre `generateToken` para comprobar que lo usa, sin reimplementar su payload en cada test.
3. **Usuario inactivo:** `{ ...userVeterinarioMock, isActive: false }` dentro del test; no se agrega un mock nuevo salvo que se repita.
4. **Un `describe` por método**, con helpers para armar el escenario (`mockUserFound`, `mockPasswordMatches`), como en `pets.service.spec.ts`.
5. **Aserciones sobre ramas negativas:** además del error, se verifica que `bcrypt.compare` y `jwtService.sign` no se llamaron, para que un cambio que se salte una validación falle.

## Risks / Trade-offs

- **bcrypt mockeado** no detecta un uso incorrecto de la librería → lo cubre el integration test existente.
- **Spy sobre `generateToken`** acopla el test a ese nombre → aceptable: es un método público del service.
