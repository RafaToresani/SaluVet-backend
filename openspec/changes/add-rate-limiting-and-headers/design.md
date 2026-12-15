# Design

## Context

`configureApp` (`src/config/configure-app.ts`) arma el pipeline global y lo reutilizan los tests de integración. No hay rate limiting, `helmet` ni CORS. Los errores salen por `HttpExceptionFilter` con un `code` estable, y los errores transversales se declaran en `src/common/errors/common.errors.ts`. El entorno se valida al arrancar con `EnvironmentVariables` (`src/config/env.validation.ts`). Swagger, en `/docs`, carga su CSS desde cdnjs y el favicon desde nestjs.com. Ver `proposal.md` y la spec delta de `http-security`.

## Goals / Non-Goals

**Goals:** límites configurables por entorno, un `429` con el mismo contrato que el resto de los errores, y headers y CORS en un solo lugar del pipeline.

**Non-Goals:** ver "Fuera de alcance" en `proposal.md`.

## Decisions

### `@nestjs/throttler` con dos throttlers con nombre
`ThrottlerModule.forRootAsync` en `AppModule`, con `setHeaders: false` y los valores leídos de `ConfigService`:
- `global`: `RATE_LIMIT_MAX` requests cada `RATE_LIMIT_TTL_SECONDS` (100 cada 60 por defecto).
- `auth`: `AUTH_RATE_LIMIT_MAX` requests en la misma ventana (5 por defecto). Su `skipIf` lo saltea en las rutas sin el decorator `@AuthRateLimit()`, que lee con `Reflector`.

`@AuthRateLimit()` (`src/common/decorators/auth-rate-limit.decorator.ts`) marca `login` y `refresh` en `AuthController`. Las dos ventanas usan el mismo TTL para no sumar otra variable.

Alternativa descartada: `@Throttle({ default: { limit: 5 } })` en las rutas de auth. Reemplaza el límite general en vez de sumarse, y sus valores son fijos al decorar, así que no se pueden leer del entorno.

Alternativa descartada: `express-rate-limit`. Funciona como middleware antes de Nest, así que el `429` no pasaría por `HttpExceptionFilter` y el límite por ruta quedaría separado de los controllers.

### Guard propio para el `429`
`AppThrottlerGuard` (`src/common/guards/app-throttler.guard.ts`) extiende `ThrottlerGuard` y redefine `throwThrottlingException`: escribe `Retry-After` con `timeToBlockExpire` y lanza `AppException(CommonErrors.RATE_LIMIT_EXCEEDED)` (`429`, `code` `RATE_LIMIT_EXCEEDED`, `message` `Too many requests`). Se registra como `APP_GUARD` en `AppModule`, así corre antes de los guards de cada ruta. Un request rechazado no llega a validar credenciales.

Se apagan los headers de la librería (`setHeaders: false`): con throttlers con nombre los manda con sufijo (`Retry-After-auth`, `X-RateLimit-Limit-global`), que no es un contrato útil. Queda solo `Retry-After`, el header estándar.

### Tracker por IP, en memoria
Se usa el tracker por defecto (`req.ip`) y el almacenamiento en memoria de la librería. Sin `trust proxy`, detrás de un proxy todas las requests tendrían la IP del proxy; queda en "Fuera de alcance" hasta que haya un despliegue definido.

### `helmet` en `configureApp`
`app.use(helmet(...))` al principio de `configureApp`, para que cubra también los errores, las rutas inexistentes y `/docs`. Se usa la configuración por defecto y se amplía la CSP solo donde Swagger lo necesita: `img-src` suma `https://nestjs.com` por el favicon. `style-src` ya permite `https:`, que cubre el CSS de cdnjs, y los scripts de Swagger se sirven desde el mismo origen. El host del favicon va en una constante.

Alternativa descartada: desactivar la CSP. Es la protección más útil de `helmet` y Swagger funciona con un ajuste chico.

### CORS en `configureApp`
`app.enableCors` con `origin` igual a la lista de `CORS_ORIGINS` (separada por comas, sin espacios sobrantes), `exposedHeaders` con `X-Request-Id` y `Retry-After`, y sin `credentials`: la API usa tokens en el header `Authorization`, no cookies. Si la lista está vacía, `origin: false`, y no se agregan headers de CORS.

`configuration.ts` expone `cors.origins` (array) y `rateLimit` (`ttlSeconds`, `max`, `authMax`) con sus defaults.

### Validación de las variables nuevas
`EnvironmentVariables` suma los tres límites como enteros positivos opcionales, con el mismo patrón que `PORT`. `CORS_ORIGINS` se valida con un decorator propio que separa la lista y exige que cada elemento sea un origen `http` o `https` sin ruta. El mensaje nombra la variable pero no el valor, como el resto.

### Tests de integración
`test-env.ts` define límites altos por defecto (`RATE_LIMIT_MAX` y `AUTH_RATE_LIMIT_MAX` en 10000), para que los tests que hacen muchos logins no reciban `429`. El test nuevo, `http-security.int-spec.ts`, fija límites bajos y `CORS_ORIGINS` en `process.env` y después importa `createTestApp` de forma dinámica. `ConfigModule` lee el entorno al importarse `AppModule`, y Jest aísla los módulos de cada archivo de test, así que el cambio no afecta a otros archivos.

## Risks / Trade-offs

- [El contador en memoria se pierde al reiniciar y no se comparte entre instancias] → alcanza para una sola instancia; Redis queda fuera de alcance.
- [Varios usuarios detrás de la misma IP (una clínica con NAT) comparten el límite de login] → 5 intentos por minuto alcanzan para uso normal y el valor se puede subir con `AUTH_RATE_LIMIT_MAX`.
- [Swagger depende de recursos externos que la CSP podría bloquear si cambian] → la app de test no monta Swagger (lo hace `main.ts`), así que se revisa a mano en el navegador antes del PR: carga de `/docs`, sin errores de CSP en la consola, y un "Try it out".
- [El límite también cuenta los logins exitosos] → es intencional: separar exitosos de fallidos requiere contar después de validar, y el beneficio es chico con un límite por minuto.
