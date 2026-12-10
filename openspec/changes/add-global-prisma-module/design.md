# Design

## Context

Ver proposal.md (Why). Estado verificado en `main`:
- `PrismaService` está en los `providers` de `src/app.module.ts:38` y de 7 módulos: `appointments`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule` y `users`. `auth.module.ts` no lo declara: lo usa a través de `UsersModule`. Son 8 instancias.
- `PrismaService` ejecuta `$connect()` en `onModuleInit` y `$disconnect()` en `onModuleDestroy`, así que cada instancia abre y cierra su propio pool.
- `AppModule` exporta `PrismaService`, pero el módulo raíz no lo importa nadie, así que ese `exports` no tiene efecto.
- `test/integration/helpers/test-app.ts:23` obtiene la instancia con `app.get(PrismaService)`. Nest resuelve la de `AppModule`, que no es la que usan los services.
- `ConfigModule.forRoot({ isGlobal: true })` ya es un precedente de módulo global de infraestructura.

## Goals / Non-Goals

**Goals:** una sola instancia de `PrismaService` en el contenedor, sin tocar los services ni sus specs unitarios, y un test que impida volver a declararlo por módulo.

**Non-Goals:** introducir repositorios, cambiar la configuración del pool (`connection_limit`) y limpiar `ConfigService` de `schedule.module.ts`.

## Decisions

- **`PrismaModule` con `@Global()` en `src/config/prisma/prisma.module.ts`.** Declara y exporta `PrismaService`, y se importa solo en `AppModule`. Prisma es infraestructura que usan 7 de los 8 módulos, igual que `ConfigModule`, que ya es global. Alternativa descartada: un `PrismaModule` sin `@Global()` importado por cada módulo. Tendría la dependencia explícita, pero como los services usan Prisma directamente, sin repositorios, sería repetir la misma línea en 7 módulos, y no evita que alguien vuelva a ponerlo en `providers` por costumbre.
- **Vive en `src/config/prisma/`.** Ahí ya están `prisma.service.ts` y su spec, y `docs/architecture.md` define `src/config/` como infraestructura que pueden usar los módulos.
- **`AppModule` deja de declarar y exportar `PrismaService`.** Si lo siguiera declarando además de importar `PrismaModule`, Nest crearía una segunda instancia.
- **Test de instancia única en integración (`test/integration/prisma-instance.int-spec.ts`).** Con `createTestApp()`, recorrer los módulos del contenedor (`app.get(ModulesContainer)`), juntar las instancias registradas con el token `PrismaService` y exigir que sean exactamente 1. Además, verificar que `app.get(PrismaService)` es esa instancia. Va en integración porque compilar `AppModule` necesita la configuración y la base. Alternativa descartada: espiar `onModuleInit` o `$connect`, porque mide un efecto lateral y no la causa (una instancia de más en `providers`). Alternativa descartada: un grep en el CI, que es más frágil que inspeccionar el contenedor real.
- **Sensor del test.** Antes de dar el test por bueno, se vuelve a agregar temporalmente `PrismaService` a los `providers` de un módulo y se confirma que el test falla.
- **Regla en `docs/architecture.md`.** En "Dirección de las dependencias": `PrismaService` solo se declara en `PrismaModule` (global); los módulos lo inyectan sin declararlo ni importarlo. Se quita la fila de Brechas.

## Risks / Trade-offs

- [El global oculta qué módulos usan la base] → se ve en el constructor de cada service. Con un solo módulo global de dominio de datos, el costo es bajo.
- [Un spec unitario que compile un módulo real en vez de mockear] → hoy todos usan `{ provide: PrismaService, useValue: ... }`; `npm test` lo confirma.
- [Cambio del orden de `onModuleInit`] → con una sola instancia, la conexión se abre una vez, antes de `onApplicationBootstrap` de `AppModule`, igual que ahora.

## Migration Plan

Sin migración de datos. El rollback es revertir el commit.
