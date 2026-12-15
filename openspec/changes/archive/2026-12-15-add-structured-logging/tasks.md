# Tasks

## 1. Dependencias

- [x] 1.1 Instalar `nestjs-pino`, `pino-http` y `pino`, y quitar `winston` y `nest-winston`; verificar con `npm ci` y `npm run build`

## 2. Logger

- [x] 2.1 Crear `src/config/logger.config.ts` (nivel, ID, serializers, destino); verificar con un spec el nivel por status, la ruta sin query string y el error de Prisma sin datos
- [x] 2.2 Conectar `LoggerModule` en `AppModule`, `useLogger` en `configureApp` y `bufferLogs` en `main.ts`; agregar `LOG_LEVEL` a `configuration.ts` y `.env.example`
- [x] 2.3 Asignar `response.err` en los `5xx` y quitar el `console.error` del filtro; ajustar su spec
- [x] 2.4 Eliminar `LoggingInterceptor` y el `console.log` de `clinical-services.service.ts`; verificar con `npm test`

## 3. Verificación de comportamiento

- [x] 3.1 Agregar un test de integración que capture los logs y cubra los escenarios de `request-logging` (guard, ruta inexistente, JSON mal formado, header, datos sensibles); verificar con `npm run test:integration`

## 4. Enforcement y documentación

- [x] 4.1 Agregar `no-console` en `src/` y verificar que `npm run lint:check` falla con un `console.log` de prueba y pasa sin él
- [x] 4.2 Actualizar `docs/architecture.md` (pipeline y decisión) y `docs/conventions.md` (cómo loguear)

## 5. Verificación integral

- [x] 5.1 Correr `npm run lint:check`, `npm run build`, `npm test` y los tests de integración en verde
