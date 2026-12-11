# Proposal

Ticket: [#83](https://github.com/RafaToresani/SaluVet-backend/issues/83) · Rama: `bug-83/harden-auth`

## Why

El JWT se valida solo por firma y vencimiento, y dura 24 h según `.env.example`. Un usuario desactivado conserva el acceso, y un cambio de rol no se aplica, hasta que el token vence. Además, `JwtStrategy.validate()` escribe en el log el payload de cada request. Desactivar a alguien tiene que cortar su acceso en poco tiempo, y el token no debería quedar en los logs.

## What Changes

- **Access token corto:** pasa de 24 h a 15 minutos por defecto (`JWT_EXPIRES_IN`).
- **Refresh token:**
  - `login` devuelve `accessToken` y `refreshToken`.
  - El refresh token es opaco, de 256 bits aleatorios.
  - En la base se guarda solo su hash SHA-256, en una tabla nueva `refresh_tokens`, con su migración.
  - Dura 7 días, configurable con `JWT_REFRESH_EXPIRES_IN_DAYS`.
- **Endpoints nuevos:**
  - `POST /auth/refresh`: rota el par de tokens. Vuelve a leer al usuario, responde `401` si no existe o está inactivo, y emite el access token con el rol actual de la base.
  - `POST /auth/logout`: revoca el refresh token enviado.
- **Rotación y detección de reuso:** cada refresh invalida el token usado. Si se presenta un refresh token ya usado, se revoca toda su familia (la sesión).
- **Desactivar un usuario** (`toggleActive` a inactivo) revoca todos sus refresh tokens.
- **Log:** se borra el `console.log` del payload de `jwt.strategy.ts:24`.
- **Docs:** decisión nueva en `docs/architecture.md` con la limitación conocida, y las variables de entorno en `README.md` y `.env.example`.
- **BREAKING:** la respuesta de `login` suma `refreshToken` y el access token dura mucho menos. No hay frontend todavía, así que no hay clientes que migrar.

**Limitación conocida:** dentro de los 15 minutos de un access token vigente, un usuario desactivado o con otro rol conserva el acceso y el rol anteriores. Es el costo de no consultar la base en cada request.

**Fuera de alcance** (se anotan como sugerencia):
- Revocar sesiones al cambiar la contraseña o el rol.
- Rate limiting de `login` y `refresh` (`add-rate-limiting-and-headers`).
- Limpiar los refresh tokens vencidos.

## Capabilities

### New Capabilities
- `auth-sessions`: ciclo de vida de la sesión de un usuario: access token corto, refresh token rotativo, logout, revocación al desactivar al usuario y ausencia del token en los logs.

### Modified Capabilities
- `auth-test-suite`: el requisito "Cobertura de login" decía que `login` devuelve un objeto con `accessToken`. Pasa a devolver también `refreshToken`.

## Impact

- **Código:** módulo `auth` (service, controller, DTOs, mapper, strategy y un `RefreshTokensService` nuevo), `UsersService.toggleActive` y `configuration.ts`.
- **Base de datos:** modelo `RefreshToken` en `prisma/schema.prisma` y una migración nueva.
- **Config:** `.env.example`, `README.md` y el entorno de los tests de integración.
- **Tests:** unitarios de `auth` y `users`, mocks de `test/mocks/` y una suite de integración de sesiones.
- **API:** el contrato de `login` cambia y suma `POST /auth/refresh` y `POST /auth/logout`.
