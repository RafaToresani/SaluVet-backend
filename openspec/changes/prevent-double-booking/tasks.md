# Tasks

Los 5 casos de `test/integration/appointments-overlap.int-spec.ts` fallan hoy. Después de cada grupo que escriba código se frena para revisión antes de commitear.

## 1. Criterio de solapamiento

- [x] 1.1 En `validateNoOverlap`, buscar por rango del día y permitir excluir un turno por `id`; usar la exclusión al reprogramar. Actualizar `appointments.service.spec.ts`. Verificar con `npm test` y con los casos de integración "carries a different time" y "overlaps the appointment itself" en verde.

## 2. Atomicidad y reactivación

- [ ] 2.1 Agregar el método que abre la transacción y bloquea la fila del veterinario, y hacer que crear y reprogramar validen y escriban dentro de él, releyendo el turno al reprogramar. Sumar `$queryRaw` a `test/mocks/` y actualizar el spec. Verificar con `npm test` y con los dos casos de reservas y reprogramaciones simultáneas en verde.
- [ ] 2.2 En `updateAppointmentStatus`, usar el mismo método y validar al salir de `CANCELADO`. Cubrir en el spec horario tomado, horario libre y cambios que no salen de `CANCELADO`. Verificar con `npm test` y con el caso "reactivating a cancelled appointment" en verde.
- [ ] 2.3 Sumar a la suite de integración los casos de turnos contiguos, reserva sobre un turno cancelado y reactivación con horario libre. Verificar con `npm run test:integration`.
- [ ] 2.4 Registrar en Decisiones de `docs/architecture.md` que toda escritura que ocupa horario pasa por el bloqueo del veterinario. Verificar releyendo la sección.

## 3. Validar

- [ ] 3.1 `openspec validate prevent-double-booking --strict`.
- [ ] 3.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test` y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #86 quedó cerrado.
- Sugerencias para tickets aparte: las de "Fuera de alcance" en proposal.md.
