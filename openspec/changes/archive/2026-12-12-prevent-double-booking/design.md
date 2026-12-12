# Design

## Context

`AppointmentsService.validateNoOverlap` lee con el cliente global, antes de la escritura y fuera de su transacción. Compara `date` por igualdad exacta. `updateAppointmentStatus` no la llama. Solo `AppointmentsService` escribe la fecha, el horario y el estado de un turno.

## Goals / Non-Goals

**Goals:** que la validación y la escritura de un turno sean indivisibles por veterinario, sin migración.

**Non-Goals:** ver "Fuera de alcance" en proposal.md.

## Decisions

### Bloqueo de la fila del veterinario
Cada escritura que ocupa horario corre en una `$transaction` interactiva cuyo primer paso es `SELECT id FROM users WHERE id = ? FOR UPDATE` (query parametrizada con `$queryRaw`). Después valida y escribe con el mismo cliente de la transacción.

- El bloqueo dura hasta el commit, así que las reservas de un veterinario se ejecutan de a una y las de otros no esperan.
- Va primero: en `REPEATABLE READ`, las lecturas comunes posteriores ven lo que commiteó quien tenía el bloqueo.

Alternativas descartadas: transacción `Serializable` (deadlocks y reintentos) y tabla de franjas con índice único (migración y flujo de migraciones sin definir).

### Un solo punto de entrada
Un método privado abre la transacción, toma el bloqueo y ejecuta el callback. Lo usan crear, reprogramar y reactivar. `validateNoOverlap` recibe el cliente de la transacción, de modo que no se pueda validar fuera de ella.

### Releer dentro de la transacción
Reprogramar y cambiar estado leen el turno antes, para conocer el veterinario. Con el bloqueo tomado lo vuelven a leer, porque otra solicitud pudo moverlo o cancelarlo mientras esperaban. La validación usa esos datos.

### Cambios de estado
Pasan todos por el bloqueo; el solapamiento se valida solo cuando el estado actual es `CANCELADO` y el nuevo no. No se vuelve a validar la agenda ni que la fecha sea futura.

### Rango del día
Se busca con `date` entre el inicio y el fin del día en la hora del servidor, el mismo criterio que `getAppointmentsByDate`. Al reprogramar se excluye el `id` del turno.

## Risks / Trade-offs

- [Una escritura futura que no use el punto de entrada se saltea la garantía] → queda un solo método y los tests de concurrencia lo cubren.
- [La espera del bloqueo cuenta para el timeout de la transacción, 5 s por defecto] → la transacción solo hace la validación y la escritura; con el volumen de una veterinaria alcanza.
- [Los turnos ya solapados siguen en la base] → un turno solapado se puede cancelar o mover a un horario libre.
- [Los mocks no prueban el bloqueo] → la garantía se verifica contra MySQL en los tests de integración.

## Migration Plan

Sin migración. Para volver atrás, revertir el commit.
