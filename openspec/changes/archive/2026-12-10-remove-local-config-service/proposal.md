# Proposal

Ticket: [#72](https://github.com/RafaToresani/SaluVet-backend/issues/72) · Rama: `chore-72/remove-local-config-service`

## Why

`ScheduleModule` declara `ConfigService` en sus `providers` aunque `ConfigModule.forRoot({ isGlobal: true })` ya lo provee a toda la aplicación, así que Nest crea una segunda instancia solo para ese módulo. Hoy lee la misma configuración, pero es el mismo patrón que causó el #68 y puede divergir de la instancia global.

## What Changes

- Quitar `ConfigService` de los `providers` de `src/modules/schedule/schedule.module.ts`, junto con su import. `ScheduleConfigService` y `UsersService` pasan a recibir la instancia global.
- Generalizar el test de integración `test/integration/prisma-instance.int-spec.ts` en un test de providers globales con instancia única, que cubra `PrismaService` y `ConfigService` con un helper común.
- `docs/architecture.md`: la regla de "Dirección de las dependencias" sobre `PrismaService` se generaliza a los providers de módulos globales (`ConfigService` y `PrismaService`).

Fuera de alcance: los `imports: [ConfigModule]` de `auth.module.ts`. Son redundantes, pero no crean otra instancia (verificado: usan la global). Quedan como sugerencia aparte.

## Capabilities

### New Capabilities
- `app-configuration`: cuántas instancias del servicio de configuración tiene la aplicación y dónde se declaran.

### Modified Capabilities
<!-- Ninguna. `database-connection` no cambia: el test generalizado sigue cubriendo sus scenarios. -->

## Impact

- Código: `src/modules/schedule/schedule.module.ts`.
- Tests: `test/integration/prisma-instance.int-spec.ts` se reemplaza por un test generalizado. Los specs unitarios no cambian, porque `schedule-config.service.spec.ts` ya mockea `ConfigService`.
- Docs: `docs/architecture.md`.
- Comportamiento: sin cambios de API ni de configuración. La aplicación pasa de 2 instancias de `ConfigService` a 1.
