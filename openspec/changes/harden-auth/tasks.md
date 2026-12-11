# Tasks

Línea base: `npm test` con 287 tests en 18 suites, y `npm run test:integration` con 6 tests en 3 suites, todos en verde. Cada grupo termina en un commit que pasa `npm run build`, `npm test` y `npm run lint:check`.

## 1. Modelo y configuración

- [x] 1.1 Agregar `model RefreshToken` en `prisma/schema.prisma` según design.md, con la relación inversa en `User`. Levantar la base con `npm run test:db:up`, generar la migración con `npx prisma migrate dev --create-only --name add_refresh_tokens` y correr `npx prisma generate`. Verificar con `npx prisma migrate deploy` y con `npm run build`.
- [x] 1.2 Config: sumar `jwt.refreshExpiresInDays` (default 7) a `src/config/configuration.ts`, cambiar el default de `expiresIn` del módulo a `'15m'` y actualizar `.env.example`, `README.md` y `test/integration/test-env.ts` con `JWT_EXPIRES_IN=15m` y `JWT_REFRESH_EXPIRES_IN_DAYS=7`. Verificar con `grep -rn "JWT_EXPIRES_IN" README.md .env.example test src` y con el build.

## 2. Refresh tokens

- [x] 2.1 Crear `auth/services/refresh-tokens.service.ts` con emitir, rotar (atómico, con detección de reuso que revoca la familia) y revocar. Registrarlo en `AuthModule`. Sumar `refreshToken` a `test/mocks/prisma.mock.ts` y un mock del servicio en `test/mocks/auth/`.
- [x] 2.2 Escribir `refresh-tokens.service.spec.ts`: emisión (se guarda el hash, no el valor), rotación vigente, vencido, revocado, desconocido, reuso que revoca la familia, reclamo perdido en una carrera, y revocación. Verificar con `npm test` (línea base más los tests nuevos).

## 3. AuthService, controller y DTOs

- [x] 3.1 Crear `dtos/refresh-token.dto.ts`, sumar `refreshToken` a `AuthResponse` y cambiar `toAuthResponse(accessToken, refreshToken)`. Actualizar `auth.mapper.spec.ts`. Verificar con build y tests.
- [x] 3.2 `AuthService`: `login` emite también el refresh token; agregar `refresh` (usuario inexistente o inactivo responde `401`, rol actual en el access token) y `logout`. Actualizar `auth.service.spec.ts` con los casos de login y los nuevos. Verificar con `npm test`.
- [x] 3.3 `AuthController`: `POST /auth/refresh` y `POST /auth/logout` con `@HttpCode(200)` y sin `JwtAuthGuard`, con decoradores de Swagger. Actualizar `authServiceMock` y `auth.controller.spec.ts` (delegación y propagación de errores). Verificar con `npm test` y lint.

## 4. Estrategia JWT

- [x] 4.1 Borrar el `console.log` de `JwtStrategy.validate` y agregar `jwt.strategy.spec.ts`, que verifique que `validate` devuelve `userId`, `email` y `role`, y que no escribe en `console`. Verificar con `grep -n "console" src/modules/auth/strategies/jwt.strategy.ts`, que no devuelve nada, y con `npm test`.

## 5. Desactivar usuarios

- [x] 5.1 `UsersService.toggleActive`: en una `$transaction`, cambiar `isActive` y, al pasar a inactivo, revocar los refresh tokens del usuario. Al reactivar no se toca nada. Actualizar `users.service.spec.ts` con ambos casos y el mock de Prisma. Verificar con `npm test`.

## 6. Integración

- [ ] 6.1 Actualizar `auth-login.int-spec.ts` para que `login` devuelva `refreshToken`. Escribir `auth-sessions.int-spec.ts`: refresh con rotación, reuso que revoca la familia, logout, usuario desactivado que no puede renovar y cuyos tokens quedan revocados, y rol cambiado que aparece en el access token nuevo. Verificar con `npm run test:db:up`, `npm run test:integration` y `npm run test:db:down`.

## 7. Documentación

- [ ] 7.1 `docs/architecture.md`: agregar en Decisiones la entrada de sesiones (contexto, decisión y consecuencias), con la ventana de 15 minutos, y actualizar el recorrido del request si menciona el JWT. Verificar con `grep -n "refresh" docs/architecture.md` y releyendo la sección.

## 8. Validar

- [ ] 8.1 `openspec validate harden-auth --strict`.
- [ ] 8.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test` (línea base más los tests nuevos) y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [ ] 8.3 `grep -rn "eslint-disable" src test` y `grep -n "console" src/modules/auth/strategies/jwt.strategy.ts` no devuelven nada.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #83 quedó cerrado.
- Sugerencias para tickets aparte: revocar sesiones al cambiar la contraseña o el rol, rate limiting de `login` y `refresh`, y limpiar los refresh tokens vencidos.
