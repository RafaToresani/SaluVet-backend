# Design

## Context

Ver proposal.md (Why). Estado verificado en `main` (app compilada, contando las instancias registradas en `ModulesContainer`):
- Hay 2 instancias de `ConfigService`: la de `ConfigModule.forRoot({ isGlobal: true })` y la de `ScheduleModule` (`schedule.module.ts:7`).
- La instancia de `ScheduleModule` es la que reciben `ScheduleConfigService` y `UsersService` (porque `UsersModule` importa `ScheduleModule`). Lee los mismos valores de `scheduleConfig` que la global, porque el token interno de configuración es global.
- `auth.module.ts` importa `ConfigModule` sin `forRoot`. No agrega instancias: Nest lo resuelve a la global.
- `test/integration/prisma-instance.int-spec.ts` (del #68) ya cuenta las instancias de `PrismaService` recorriendo `ModulesContainer`.

## Goals / Non-Goals

**Goals:** una sola instancia de `ConfigService`, y que un mismo test proteja a todos los providers globales de que se vuelvan a declarar por módulo.

**Non-Goals:** limpiar los `imports: [ConfigModule]` de `auth.module.ts`, y cambiar la configuración o su validación (`validate-env-config` es otra área de la épica).

## Decisions

- **Quitar el provider, sin reemplazo.** `ConfigModule` es global, así que `ScheduleConfigService` resuelve `ConfigService` sin que el módulo lo declare ni importe nada. Alternativa descartada: agregar `imports: [ConfigModule]` en `ScheduleModule`, que es redundante con el global.
- **Test generalizado `test/integration/global-providers.int-spec.ts`.** Reemplaza a `prisma-instance.int-spec.ts`. Un helper local `collectInstances(app, token)` junta las instancias distintas registradas con un token en todos los módulos. Un `it.each` sobre `[PrismaService, ConfigService]` exige, para cada token, exactamente una instancia, y que sea la que devuelve `app.get(token)`. Agregar otro provider global queda en una línea. Alternativa descartada: un test aparte para `ConfigService`, que duplicaría la lógica.
- **El helper vive en el mismo spec.** Solo lo usa este test. Si otro lo necesita, se mueve a `test/integration/helpers/`.
- **Sensor.** Se prueba con los dos tokens: volver a declarar temporalmente `ConfigService` en `schedule.module.ts` hace fallar el caso de `ConfigService`. El caso de `PrismaService` ya se probó en el #68 y se vuelve a correr con el test nuevo.
- **Regla en `docs/architecture.md`.** El ítem de `PrismaService` se generaliza: los providers de los módulos globales (`ConfigService` de `ConfigModule` y `PrismaService` de `PrismaModule`) se inyectan sin declararlos en `providers` ni importar su módulo, porque declararlos de nuevo crea otra instancia.

## Risks / Trade-offs

- [Un spec unitario que compile `ScheduleModule` real] → no hay: `schedule-config.service.spec.ts` declara `{ provide: ConfigService, useValue: configServiceMock }`. `npm test` lo confirma.
- [Perder historial del test del #68 al renombrarlo] → se usa `git mv`, así el archivo conserva el historial.

## Migration Plan

Sin migración. El rollback es revertir el commit.
