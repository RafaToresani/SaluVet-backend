# Design

## Context

- `JwtStrategy.validate()` (`jwt.strategy.ts:23-26`) devuelve el payload sin tocar la base, y `AuthService.login` solo controla `isActive` al emitir el token. El módulo firma con `expiresIn: config.get('jwt.expiresIn') || '1h'`, y `.env.example` pone `24h`.
- `UsersService.toggleActive` cambia `isActive` con `PrismaService` directo. Los services no usan repositorios (ver `docs/architecture.md`).
- `AuthModule` importa `UsersModule`. Si `UsersModule` importara de `auth`, habría un ciclo.
- `ResponseInterceptor` envuelve toda respuesta de éxito. `login` responde `201` y el test de integración actual lo espera.
- `resetDatabase` de los tests de integración trunca todas las tablas, así que una tabla nueva se limpia sola. El `globalSetup` aplica las migraciones con `prisma migrate deploy`.
- Línea base: 287 tests unitarios en 18 suites y 6 de integración en 3 suites.

## Goals / Non-Goals

**Goals:**
- Que desactivar a un usuario corte su acceso en como máximo 15 minutos, y su capacidad de renovar la sesión de inmediato.
- Que un refresh token robado tenga vida corta: se usa una vez, y su reuso revoca la sesión.

**Non-Goals:**
- Consultar la base en cada request: se eligió B justamente para no hacerlo (ver #83).
- Revocar sesiones al cambiar la contraseña o el rol, rate limiting y limpieza de tokens vencidos.
- Cambiar el código de estado de `login` (`201`) ni el envelope (#69).

## Decisions

### Refresh token opaco y hasheado con SHA-256
Se genera con `randomBytes(32)` en `base64url` y se guarda solo `sha256(token)` en hexa. Como el valor ya es aleatorio y de alta entropía, un hash rápido alcanza y permite buscar por `tokenHash`. Se descartó `bcrypt`, que obligaría a recorrer filas, y un refresh JWT, que no se puede revocar sin guardarlo igual.

### Modelo `RefreshToken`
Tabla `refresh_tokens`:

| Campo | Tipo | Nota |
|---|---|---|
| `id` | `String @id @default(uuid())` | |
| `userId` | `String` | FK a `users`, `onDelete: Cascade` |
| `tokenHash` | `String @unique @db.VarChar(64)` | |
| `familyId` | `String` | UUID que comparten los tokens de una sesión |
| `expiresAt` | `DateTime` | |
| `usedAt` | `DateTime?` | se completa al rotar |
| `revokedAt` | `DateTime?` | se completa al revocar |
| `createdAt` | `DateTime @default(now())` | |

Índices en `userId` y `familyId`. La migración se genera con `npx prisma migrate dev --create-only` contra la base de test de Docker.

### Rotación atómica
`RefreshTokensService.rotate` reclama el token con un solo `updateMany` (`where: tokenHash, usedAt: null, revokedAt: null, expiresAt > ahora`, `data: usedAt`). Si `count` es 1, emite el par nuevo en la misma familia. Así, dos pedidos simultáneos no pueden ganar los dos.

Si `count` es 0, se busca el token:
- **No existe, está revocado o venció:** `401`.
- **Existe con `usedAt`:** es un reuso. Se revoca toda la familia (`updateMany` sobre `familyId` con `revokedAt: null`) y se responde `401`.

Se descartó una ventana de gracia para reintentos del cliente: es más simple y más segura, aunque un cliente que pierda la respuesta de un refresh tendrá que iniciar sesión de nuevo.

### Quién hace qué
- **`RefreshTokensService`** (`auth/services/`): emitir, rotar y revocar. Es el único que conoce el hash y la tabla.
- **`AuthService`:** `login`, `refresh` y `logout`. Firma el access token con `generateToken` (sin cambios de firma) y arma la respuesta con `toAuthResponse(accessToken, refreshToken)`.
- **`refresh`** lee el usuario con `include: { user: true }` en la misma consulta del token. Si el usuario está inactivo, responde `401` y no emite nada. El rol del access token sale de ese usuario.

### Endpoints
- `POST /auth/refresh` y `POST /auth/logout` reciben `{ refreshToken }` (`RefreshTokenDto`, `IsString` + `IsNotEmpty`). No llevan `JwtAuthGuard`: la credencial es el refresh token, y el logout tiene que funcionar con el access token vencido.
- Ambos responden `200` con `@HttpCode(200)`. `login` se queda en `201`.
- `logout` es idempotente: un token desconocido o ya revocado responde igual, para no revelar si existía.
- Los errores de refresh usan `UnauthorizedException` con un mismo mensaje, sin distinguir la causa.

### Revocar al desactivar
`UsersService.toggleActive` hace, en una `$transaction`, el cambio de `isActive` y, si el usuario pasa a inactivo, `refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt } })`. Se usa `PrismaService` directo, como el resto de los services, para no crear un ciclo entre `users` y `auth`. Se descartaron `forwardRef` y un sistema de eventos por ser más complejos para una sola llamada.

Aunque `refresh` ya rechaza a los inactivos, revocar evita que al reactivar al usuario reviva una sesión vieja.

### Configuración
- `JWT_EXPIRES_IN`: el default del módulo pasa de `'1h'` a `'15m'`, y `.env.example`, `README.md` y el entorno de test, de `24h` y `1h` a `15m`.
- `JWT_REFRESH_EXPIRES_IN_DAYS`: entero, default `7`, en `configuration.ts` como `jwt.refreshExpiresInDays`. Se usa un número de días y no una cadena como `7d` para no depender de `ms`, que hoy es una dependencia transitiva.

### Log
Se borra el `console.log` de `JwtStrategy.validate`. Sumar logging estructurado queda para `add-structured-logging`.

## Risks / Trade-offs

- [Un access token vigente conserva acceso y rol hasta 15 minutos] → Es la limitación elegida con B. Se documenta en `docs/architecture.md`.
- [Un cliente que pierde la respuesta de un refresh queda con un token usado y pierde la sesión] → Aceptado: sin ventana de gracia. Hay que iniciar sesión de nuevo.
- [En dos refresh simultáneos con el mismo token, el perdedor ve el token como usado y revoca la familia, y puede dejar sin sesión también al ganador] → Es el mismo caso que un reuso y se trata igual, por seguridad. Un cliente bien hecho no refresca en paralelo.
- [La tabla crece con tokens usados y vencidos] → Fuera de alcance. Se anota como sugerencia: limpiarlos con una tarea programada.
- [La migración se aplica en producción antes que el código nuevo] → Es solo una tabla nueva, así que el código viejo no se rompe. Hay que migrar antes de desplegar.
- [Cambia la respuesta de `login`] → No hay frontend. Swagger refleja el cambio.
