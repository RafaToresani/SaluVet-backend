# Design

## Context

- `prisma/schema.prisma`: `EWeekDay` = `LUNES`…`DOMINGO`; `EUserRole` = `SUPERADMIN`, `RECEPCIONISTA`, `VETERINARIO`.
- `appointments.service.ts:481` `getWeekDay(date)` mapea `getDay()` (0 = domingo) a `EWeekDay`. Es privado; los tests ya lo alcanzan con `service['getWeekDay']` (líneas 728 y 742 del spec).
- `tsc --noEmit` hoy: 12 errores, todos en estos dos specs. Estado de tests: 5 suites fallan (3 tests y 2 que no compilan).

Motivación y alcance: ver `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Que las dos suites compilen y corran, con cambios mínimos y sin perder la intención de cada test.

**Non-Goals:**
- Tocar código de producción, arreglar Auth (#32) o Pets (#33), ni el lint de estos archivos (#35).

## Decisions

1. **Reemplazo directo de nombres.** `MONDAY` → `LUNES` y `TUESDAY` → `MARTES`. Son los equivalentes exactos; el resto del archivo ya usa `LUNES`/`MARTES` (líneas 102 y 108).
2. **Día desde fecha en `appointments`:** usar `service['getWeekDay'](new Date('2026-01-01'))`, igual que ya hacen otros tests del mismo archivo, en vez de duplicar el mapeo en el test. *Alternativa:* calcular el `EWeekDay` a mano; descartada porque duplica lógica y puede divergir.
3. **`EUserRole.ADMIN` → `EUserRole.RECEPCIONISTA`.** El test verifica "el rol no es VETERINARIO", así que cualquier rol existente distinto sirve; `RECEPCIONISTA` es el más cercano a un rol operativo. *Alternativa:* `SUPERADMIN`; equivalente para el test.
4. **`'SUNDAY'` como día inválido:** `'SUNDAY' as EWeekDay`, con el valor intacto, porque el test espera el mensaje `Día SUNDAY no encontrado`. *Alternativa:* cambiar a un valor válido; descartada porque rompería la intención.
5. **Reloj fijo en `appointments.service.spec.ts`.** `jest.useFakeTimers` con `now` = `2025-06-01T12:00:00Z` (anterior a todas las fechas del archivo, en cualquier zona horaria) y `doNotFake` con todo salvo `Date`, para no tocar timers ni microtasks que usan Nest y los mocks async. Se activa en `beforeAll` y se restaura en `afterAll`. *Alternativas:* fechas relativas a `new Date()` (obliga a reescribir el cálculo del día de la semana en varios tests) y fechas de futuro lejano (frágil y dependiente del día de la semana); descartadas.
6. **Otros fallos de runtime:** si aparece alguno que no sea de enums, tipos o reloj, se detiene el trabajo y se decide, sin absorberlo en silencio.

## Risks / Trade-offs

- **Fallos ocultos:** estas suites no corrían; al compilar aparecieron 6 tests rojos por el reloj → se incluyen acá; la tarea 1.4 verifica que no queden otros.
- **`new Date()` congelado:** los tests que usan `new Date()` a propósito ("ayer", "ahora") dependen de que el reloj no avance → con `Date` fijo siguen siendo coherentes entre sí.
- **Rama apilada** sobre #35 → se mergea después, y si #35 cambia, se rebasea.
