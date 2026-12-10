# Design

## Context

Ver proposal.md - Why. El cambio solo toca dos `*.spec.ts` y reutiliza los mocks que ya existen:

- `appointments.service.spec.ts` congela `Date` en `2025-06-01`, así que las fechas fijas de 2026 nunca quedan en el pasado.
- `scheduleConfigMock` tiene los siete días activos, de 480 a 1080 (08:00 a 18:00).
- `appointmentMock` tiene `date: 2026-01-01`, `startTime: 10` y `duration: 0`. El `startTime` de 10 queda **fuera** del horario de atención.

## Goals / Non-Goals

**Goals:**
- Que cada test nuevo falle si el servicio deja de hacer lo que el test describe.

**Non-Goals:**
- Tocar `test/mocks/`. `appointmentMock` lo usan otros tests; cambiar su `startTime` podría alterar lo que verifican.
- Refactorizar los tests que ya existen en esos archivos.

## Decisions

**1. Turno original con horario válido, armado en el propio test.**
Para "solo `newDate`", el servicio conserva el `startTime` original y lo valida contra el horario de atención. Con `appointmentMock` (10) el servicio rechazaría la reprogramación. El test usa `{ ...appointmentMock, startTime: 600 }` como turno original.
- Alternativa descartada: cambiar `startTime` en `appointmentMock`. Lo usan otros tests.

**2. Verificar el `data` del `update`, no solo el resultado.**
`getAppointmentByIdToResponse` se espía y devuelve un valor fijo, como en el caso exitoso que ya existe. El resultado no demuestra qué valores se guardaron. La verificación central es que `prisma.appointment.update` recibe la fecha y la hora esperadas. Se usa `expect.objectContaining` sobre `where` y `data`, porque el `include` ya lo cubre el caso exitoso.

**3. Pets: verificar el mismo `where` en `findMany` y `count`.**
El test con filtro y paginación pasa `searchTerm`, `page`, `size` y `sort`. Verifica que `findMany` recibe el `where` con el `OR` junto con `skip`, `take` y `orderBy`, que `count` recibe ese mismo `where`, y el `meta` completo.

**4. `searchTerm` de solo espacios.**
Se verifica que `findMany` y `count` reciben `where: {}`. Es el comportamiento actual (`searchTerm.trim() !== ''`), y el test lo fija.

**5. El test vacío de Pets se reescribe en el mismo lugar.**
Se conserva el nombre `should return paginated pets with filters`, porque describe justo el caso nuevo. El de Appointments se borra: su caso ya está cubierto.

## Risks / Trade-offs

- [Los tests fijan comportamiento actual que podría ser discutible, como tratar los espacios como "sin filtro"] → Es el contrato vigente. Si cambia, el test debe cambiar junto con el código.
- [`expect.objectContaining` en el `update` no verifica el `include`] → Ya lo verifica el caso exitoso completo.
