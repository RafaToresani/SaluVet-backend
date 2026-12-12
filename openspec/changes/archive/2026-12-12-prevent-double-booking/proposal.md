# Proposal

Ticket: [#86](https://github.com/RafaToresani/SaluVet-backend/issues/86) · Rama: `bug-86/prevent-double-booking`

## Why

Un veterinario puede terminar con dos turnos en el mismo horario: por reservas simultáneas, por turnos del mismo día con distinta hora en `date` o al reactivar un turno cancelado. Además, reprogramar rechaza horarios libres porque el turno choca consigo mismo. La agenda es la base de la atención.

## What Changes

- Crear, reprogramar y reactivar un turno validan el solapamiento y guardan en una sola operación, serializada por veterinario.
- Reprogramar no cuenta al propio turno como solapamiento.
- El solapamiento se busca entre todos los turnos del día, sin importar la hora que traiga `date`.
- Sacar un turno de `CANCELADO` vuelve a validar el solapamiento y responde `400` si el horario está ocupado.

**Fuera de alcance** (sugerencias para tickets aparte):
- El día de la semana se calcula con la zona horaria del servidor: en UTC-3, una `date` sin hora (`2027-03-01`) se toma como el día anterior ([#87](https://github.com/RafaToresani/SaluVet-backend/issues/87)).
- Validar los elementos de `services` en el DTO de creación.
- Restringir las transiciones de estado de un turno.
- Corregir turnos ya solapados en la base.

## Capabilities

### New Capabilities
- `appointment-booking`: qué turnos puede tener un veterinario sin solaparse, al crearlos, reprogramarlos y cambiar su estado.

### Modified Capabilities

Ninguna. `appointments-test-suite` no cambia sus requisitos.

## Impact

- **Código:** `AppointmentsService` y su spec, y `test/mocks/` de Prisma.
- **Base de datos:** sin cambios de schema ni migración. Suma un bloqueo de fila sobre `users`.
- **API:** mismos endpoints y respuestas. `update-status` puede responder `400` al reactivar.
- **Tests:** `test/integration/appointments-overlap.int-spec.ts`, ya escrito, con los 5 casos en rojo.
