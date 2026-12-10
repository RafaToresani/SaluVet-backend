# Proposal

Ticket: [#68](https://github.com/RafaToresani/SaluVet-backend/issues/68) · Rama: `bug-68/add-global-prisma-module`

## Why

`PrismaService` (que extiende `PrismaClient`) está declarado en los `providers` de `AppModule` y de 7 módulos de dominio. Nest crea una instancia por módulo que lo declara, así que hoy hay 8 `PrismaClient`, cada uno con su propio pool de conexiones a MySQL. Se desperdician conexiones, se puede agotar el límite del servidor, y los tests de integración resetean la base con un cliente distinto del que usan los services.

## What Changes

- Nuevo `PrismaModule` con `@Global()` en `src/config/prisma/`, que declara y exporta `PrismaService`.
- `AppModule` importa `PrismaModule` una sola vez y deja de declarar y exportar `PrismaService`.
- Se quita `PrismaService` de los `providers` de `appointments`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule` y `users`. Los services no cambian: siguen inyectando `PrismaService`.
- Test de integración que verifica que la aplicación tiene una sola instancia de `PrismaService`.
- `docs/architecture.md`: se quita la brecha de Prisma y se agrega la regla de que `PrismaService` solo se declara en `PrismaModule`.

Corrección de la evidencia: el ticket y `docs/architecture.md` hablan de 9 instancias, pero son 8. `auth.module.ts` no declara `PrismaService`.

Fuera de alcance: `ConfigService` declarado en los `providers` de `schedule.module.ts` aunque `ConfigModule` ya es global. Queda como sugerencia aparte.

## Capabilities

### New Capabilities
- `database-connection`: cuántos clientes de Prisma tiene la aplicación y dónde se declaran.

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- Código: `src/config/prisma/prisma.module.ts` (nuevo), `src/app.module.ts` y los 7 `src/modules/*/*.module.ts` mencionados.
- Tests: un test de integración nuevo en `test/integration/`. Los specs unitarios no cambian, porque ya mockean `PrismaService` con `{ provide: PrismaService, useValue: ... }`.
- Docs: `docs/architecture.md`.
- Comportamiento: sin cambios de API, dependencias ni CI. Al arrancar, la aplicación abre un solo pool de conexiones en lugar de 8.
