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
5. **Fallos de runtime que aparezcan al compilar:** se miden antes de tocar nada más. Si son de nombres o tipos de enum, se arreglan acá. Si son de lógica (test o código), se detiene el trabajo y se decide, sin absorberlos en silencio.

## Risks / Trade-offs

- **Fallos ocultos:** estas suites no corren hoy; al compilar pueden aparecer tests rojos por otras causas → tarea 1.3 mide y reporta antes de seguir.
- **Rama apilada** sobre #35 → se mergea después, y si #35 cambia, se rebasea.
