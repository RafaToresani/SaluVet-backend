# Tasks

## 1. Validación del entorno

- [x] 1.1 Agregar la constante con los niveles de `pino` en `src/config/constants/logger.constants.ts`
- [x] 1.2 Crear `src/config/env.validation.ts` con `EnvironmentVariables` y `validateEnv` según la spec y el design; verificar con `src/config/env.validation.spec.ts` que cubra cada obligatoria faltante o vacía, cada formato inválido, las opcionales vacías o ausentes, varios errores en un mensaje y que el mensaje no contenga el valor
- [x] 1.3 Pasar `validate: validateEnv` y `expandVariables: true` a `ConfigModule.forRoot` en `src/app.module.ts`; verificar que `npm run test:integration` sigue en verde (el entorno completo arranca)
- [x] 1.4 Verificar a mano que `node dist/main` con `SUPERADMIN_EMAIL` y `PORT` inválidos no arranca y el error nombra ambas variables, y que arranca con el `.env` local. La falta de una variable se cubre con el test unitario: el cliente de Prisma carga el `.env` del proyecto por su cuenta, así que no se puede simular a mano sin moverlo

## 2. Configuración de ejemplo y documentación

- [x] 2.1 Renombrar en `.env.example` `DEFAULT_STARTIME` y `DEFAULT_ENDTIME` a `SCHEDULE_CONFIG_START_TIME` y `SCHEDULE_CONFIG_END_TIME`; verificar que todas las variables de `EnvironmentVariables` aparecen en `.env.example`
- [x] 2.2 Actualizar `docs/architecture.md`: `src/config/` incluye la validación del entorno, y una variable nueva se declara en `configuration.ts` y en `EnvironmentVariables`

## 3. Verificación integral

- [x] 3.1 Correr `npm run lint:check`, `npm run build`, `npm test` y los tests de integración en verde

## Workflow follow-up

- Archivar el cambio cuando el PR esté mergeado.
