# Proposal

Ticket: [#34](https://github.com/RafaToresani/SaluVet-backend/issues/34) · Rama: `test-34/fix-weekday-specs` (apilada sobre `chore-35/fix-lint-errors`, ver Impact)

## Why

`schedule-config.service.spec.ts` y `appointments.service.spec.ts` no compilan: usan nombres de enum que ya no existen y comparan tipos incompatibles. Las dos suites no corren, el sensor de tests queda en rojo y el lint reporta tipos `error` en esos archivos (bloquea #35).

## What Changes

Verificado con `tsc --noEmit` (12 errores en 2 archivos) y leyendo el código:

- **`appointments.service.spec.ts:406`:** el test compara `day.weekday` (`EWeekDay`, string) con `Date#getDay()` (number). **El código de `appointments` está bien**: `getWeekDay` (`appointments.service.ts:481`) ya mapea `getDay()` a `EWeekDay`. El bug es solo del test, que debe usar ese mapeo.
- **`schedule-config.service.spec.ts`:**
  - `EWeekDay.MONDAY`/`TUESDAY` → `LUNES`/`MARTES` (líneas 130, 131, 282, 293, 299, 310, 321, 332, 343).
  - `EUserRole.ADMIN` (línea 172) no existe; el test es "rol no es VETERINARIO", así que usa un rol existente que no sea veterinario.
  - Línea 206: el test usa `'SUNDAY'` a propósito como día inválido; hay que tiparlo para que compile sin perder la intención.
- Sin cambios en código de producción.

Fuera de alcance: tests de Auth (#32) y Pets (#33), lint de estos archivos (se cierra en #35 una vez que compilen).

## Capabilities

### New Capabilities
- `unit-test-suite`: la suite de tests unitarios compila y sus tests usan el modelo de datos vigente (enums y tipos reales).

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- Archivos: `src/modules/schedule/services/schedule-config.service.spec.ts` y `src/modules/appointments/services/appointments.service.spec.ts`.
- Al compilar, las dos suites empiezan a ejecutarse por primera vez en este estado: pueden aparecer fallos de runtime hoy ocultos. Se miden al aplicar (tarea 1.3) y, si no son de enums, se decide qué hacer en lugar de absorberlos en silencio.
- **Rama apilada:** sale de `chore-35/fix-lint-errors` y no de `main` porque el commit de formato de #35 reescribió estos mismos archivos; una rama desde `main` chocaría. Se mergea después de #35.
- Texto del ticket: no menciona `EUserRole.ADMIN` ni la línea 206 (pendiente de actualizar en GitHub).
- Relacionado: [#35](https://github.com/RafaToresani/SaluVet-backend/issues/35) (lint), [#27](https://github.com/RafaToresani/SaluVet-backend/issues/27) (CI).
