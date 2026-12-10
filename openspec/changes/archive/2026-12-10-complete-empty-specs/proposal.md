# Proposal

Ticket: [#43](https://github.com/RafaToresani/SaluVet-backend/issues/43) · Rama: `test-43/complete-empty-specs`

## Why

Dos tests unitarios pasan sin verificar nada: el CI en verde no prueba esos casos y la cobertura que reportan es falsa. Además, hay comportamiento de `searchPets` y de `rescheduleAppointment` que ningún test cubre.

## What Changes

- `pets.service.spec.ts`:
  - El test vacío `should return paginated pets with filters` pasa a verificar el filtro combinado con la paginación: el mismo `where` llega a `findMany` y a `count`, y el `meta` refleja página, tamaño, orden y total.
  - Se agrega un test para un `searchTerm` de solo espacios, que se trata como búsqueda sin filtro.
- `appointments.service.spec.ts`:
  - Se borra el test vacío `should reschedule an appointment successfully`. Es un duplicado del caso exitoso que ya existe (`should reschedule appointment successfully`) y sus mocks son de `createAppointment`, no de `rescheduleAppointment`.
  - Se agregan dos tests de reprogramación parcial: con solo `newDate` se conserva el `startTime` original, y con solo `newStartTime` se conserva la `date` original.
- Sin cambios en código de producción.

Fuera de alcance: una regla de lint que prohíba tests sin asserts (`jest/expect-expect`). Se anota como sugerencia aparte.

## Capabilities

### New Capabilities
- `appointments-test-suite`: qué deben verificar los tests unitarios del servicio de Appointments (por ahora, la reprogramación).

### Modified Capabilities
- `pets-test-suite`: se agregan requirements de cobertura de la búsqueda paginada de mascotas y de no dejar tests sin verificaciones.

## Impact

- Archivos: `src/modules/pets/services/pets.service.spec.ts` y `src/modules/appointments/services/appointments.service.spec.ts`.
- Sin efecto en producción ni en dependencias. El CI corre estos tests sin DB.
- Cantidad de tests: Appointments sube en uno (se borra uno y se agregan dos) y Pets sube en uno.
