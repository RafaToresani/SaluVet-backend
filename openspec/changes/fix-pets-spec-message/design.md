# Design

## Context

- `pets.service.ts:26` devuelve "El dueño ya tiene una mascota con ese nombre".
- `pets.controller.spec.ts:39` usa ese mismo texto; `pets.service.spec.ts:34` conserva "un mascota", de antes del commit `f9629da`.
- El test falla con: esperado "…tiene un mascota…", recibido "…tiene una mascota…".

Motivación y alcance: ver `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Que el spec del servicio espere el mensaje vigente.

**Non-Goals:**
- Tocar producción, completar el test vacío de filtros, o introducir constantes compartidas.

## Decisions

1. **Corregir el test, no el código.** "Una mascota" es la concordancia gramatical correcta, el servicio fue corregido a propósito y el spec del controller ya lo usa. *Alternativa:* volver el servicio a "un mascota"; descartada porque reintroduce el error y rompería el spec del controller.
2. **Cambio mínimo de una línea**, sin refactor de mensajes. *Alternativa:* constante compartida entre servicio y specs; es útil pero amplía el alcance, así que queda como sugerencia.

## Risks / Trade-offs

- **El texto sigue duplicado en tres lugares** → puede volver a divergir; se anota como sugerencia.
