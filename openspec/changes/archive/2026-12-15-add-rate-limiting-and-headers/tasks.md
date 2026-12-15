# Tasks

## 1. Dependencias y configuración

- [x] 1.1 Instalar `@nestjs/throttler` y `helmet`; verificar con `npm ci` y `npm run build`
- [x] 1.2 Sumar a `EnvironmentVariables` `RATE_LIMIT_TTL_SECONDS`, `RATE_LIMIT_MAX`, `AUTH_RATE_LIMIT_MAX` (enteros positivos opcionales) y `CORS_ORIGINS` (lista de orígenes `http`/`https` sin ruta); verificar con casos nuevos en `env.validation.spec.ts`, incluido que el error no contiene el valor
- [x] 1.3 Exponer `rateLimit` (`ttlSeconds`, `max`, `authMax`) y `cors.origins` en `configuration.ts` con sus defaults; agregar las variables a `.env.example` y límites altos en `test/integration/test-env.ts`

## 2. Rate limiting

- [x] 2.1 Declarar `CommonErrors.RATE_LIMIT_EXCEEDED` (`429`) y crear `AppThrottlerGuard`, que escribe `Retry-After` y lanza `AppException`; verificar con un spec unitario del guard
- [x] 2.2 Crear `@AuthRateLimit()` y registrar `ThrottlerModule.forRootAsync` (throttlers `global` y `auth`, `setHeaders: false`) y `AppThrottlerGuard` como `APP_GUARD` en `AppModule`; marcar `login` y `refresh`; verificar que `npm test` sigue en verde
- [x] 2.3 Crear `test/integration/http-security.int-spec.ts` con límites bajos que cubra: `429` con cuerpo, `code` y `Retry-After` al superar el límite general; `429` en login al superar el de auth; otra ruta sigue respondiendo después del `429` de login; verificar con `npm run test:integration`

## 3. Headers y CORS

- [x] 3.1 Agregar `helmet` al inicio de `configureApp`, con `img-src` ampliado para el favicon de Swagger; verificar en `http-security.int-spec.ts` `X-Content-Type-Options`, `X-Frame-Options` y la ausencia de `X-Powered-By` en una respuesta exitosa y en un `404`
- [x] 3.2 Agregar `enableCors` en `configureApp` con `CORS_ORIGINS`, `exposedHeaders` y sin `credentials`; verificar en `http-security.int-spec.ts` origen permitido, preflight con `Authorization`, origen no permitido y, en un test con `CORS_ORIGINS` vacía, que no hay `Access-Control-Allow-Origin`
- [x] 3.3 Verificar a mano en el navegador que `/docs` carga sin errores de CSP en la consola y que "Try it out" funciona

## 4. Documentación y verificación integral

- [x] 4.1 Actualizar `docs/architecture.md`: pipeline global (`helmet`, CORS), guard global de rate limiting en el recorrido del request, y una decisión nueva
- [x] 4.2 Correr `npm run lint:check`, `npm run build`, `npm test` y los tests de integración en verde

## Workflow follow-up

- Archivar el cambio cuando el PR esté mergeado y verificar que #97 quede cerrado.
