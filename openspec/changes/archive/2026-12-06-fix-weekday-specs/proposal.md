# Proposal

Ticket: [#34](https://github.com/RafaToresani/SaluVet-backend/issues/34) · Rama: `test-34/fix-weekday-specs` (apilada sobre `chore-35/fix-lint-errors`, ver Impact)

## Why

`schedule-config.service.spec.ts` y `appointments.service.spec.ts` no compilan: usan nombres de enum que ya no existen y comparan tipos incompatibles. Además, `appointments.service.spec.ts` usa fechas fijas de 2026 que ya son pasado, así que apenas compila, 6 tests fallan por el reloj. Las dos suites no corren, el sensor de tests queda en rojo y el lint reporta tipos `error` en esos archivos (bloquea #35).

## What Changes

Verificado con `tsc --noEmit` (12 errores en 2 archivos) y leyendo el código:

- **`appointments.service.spec.ts:406`:** el test compara `day.weekday` (`EWeekDay`, string) con `Date#getDay()` (number). **El código de `appointments` está bien**: `getWeekDay` (`appointments.service.ts:481`) ya mapea `getDay()` a `EWeekDay`. El bug es solo del test, que debe usar ese mapeo.
- **`schedule-config.service.spec.ts`:**
  - `EWeekDay.MONDAY`/`TUESDAY` → `LUNES`/`MARTES` (líneas 130, 131, 282, 293, 299, 310, 321, 332, 343).
  - `EUserRole.ADMIN` (línea 172) no existe; el test es "rol no es VETERINARIO", así que usa un rol existente que no sea veterinario.
  - Línea 206: el test usa `'SUNDAY'` a propósito como día inválido; hay que tiparlo para que compile sin perder la intención.
- **`appointments.service.spec.ts` depende del reloj real.** Usa fechas fijas (`2026-01-01`, `2026-01-02`, `2026-05-01`) y el servicio rechaza fechas pasadas (`appointments.service.ts:98` y `:170`). Hoy es 2026-12-06, así que 6 tests fallan con "no puede ser en el pasado". Se congela `Date` en el spec con fake timers, a una fecha anterior a todas las del archivo. Los tests que usan `new Date()` a propósito (por ejemplo "ayer") siguen coherentes.
- Sin cambios en código de producción.

Fuera de alcance: tests de Auth (#32) y Pets (#33), lint de estos archivos (se cierra en #35 una vez que compilen).

## Capabilities

### New Capabilities
- `unit-test-suite`: la suite de tests unitarios compila y sus tests usan el modelo de datos vigente (enums y tipos reales).

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- Archivos: `src/modules/schedule/services/schedule-config.service.spec.ts` y `src/modules/appointments/services/appointments.service.spec.ts`.
- Al compilar, las dos suites empiezan a ejecutarse y aparecieron fallos de runtime hoy ocultos: los 6 de reloj se incluyen en este cambio (decidido con el usuario); cualquier otro que no sea de enums, tipos o reloj se decide antes de absorberlo.
- **Rama apilada:** sale de `chore-35/fix-lint-errors` y no de `main` porque el commit de formato de #35 reescribió estos mismos archivos; una rama desde `main` chocaría. Se mergea después de #35.
- Texto del ticket: no mencionaba `EUserRole.ADMIN`, la línea 206 ni la causa del reloj; se actualiza en GitHub.
- Relacionado: [#35](https://github.com/RafaToresani/SaluVet-backend/issues/35) (lint), [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27) (CI).
