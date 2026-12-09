# Tasks

Línea base: `npx jest src/modules/auth` = 2 tests (`should be defined`).

## 1. Tests de AuthService

- [x] 1.1 En `auth.service.spec.ts`, agregar `describe('login')` con los casos usuario inexistente, usuario inactivo, contraseña inválida y credenciales válidas (`jest.spyOn(bcrypt, 'compare')`). Verificar que `npx jest src/modules/auth/services` pasa.
- [x] 1.2 Agregar `describe('generateToken')`: payload `{ sub, email, role }` sin contraseña, y valor devuelto igual al de `sign`. Verificar que `npx jest src/modules/auth/services` pasa.

## 2. Tests de AuthController

- [x] 2.1 En `auth.controller.spec.ts`, agregar `describe('login')`: delega con el mismo DTO, devuelve el resultado y propaga el error del service. Verificar que `npx jest src/modules/auth/controllers` pasa.

## 3. Verificación final

- [x] 3.1 Verificar que el diff solo contiene `*.spec.ts` y, si hizo falta, `test/mocks/`, y que `npm test`, `npm run lint:check` y `npm run build` pasan.
- [ ] 3.2 Abrir el pull request y verificar en Actions que el CI queda en verde.

## Workflow follow-up

- Archivar el change `add-auth-tests` cuando el CI esté en verde y verificar que #44 quedó cerrado.
