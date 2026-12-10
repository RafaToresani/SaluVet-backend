# Tasks

## 1. Pets

- [ ] 1.1 En `pets.service.spec.ts`, reescribir `should return paginated pets with filters` para verificar el filtro con paginación: el mismo `where` en `findMany` y `count`, `skip`, `take` y `orderBy`, y el `meta` completo. Verificar que pasa con `npx jest src/modules/pets/services/pets.service.spec.ts`.
- [ ] 1.2 Agregar un test de `searchTerm` de solo espacios que verifique `where: {}` en `findMany` y `count`. Verificar que pasa con el mismo comando.
- [ ] 1.3 Confirmar que en `pets.service.spec.ts` no quedan `TODO` de tests pendientes (`grep -n TODO`).

## 2. Appointments

- [ ] 2.1 En `appointments.service.spec.ts`, borrar el test vacío `should reschedule an appointment successfully`. Verificar que en `describe('rescheduleAppointment')` queda un solo caso exitoso.
- [ ] 2.2 Agregar un test de reprogramación con solo `newDate`, con un turno original con `startTime: 600`, que verifique que `update` recibe la fecha nueva y `startTime: 600`. Verificar que pasa con `npx jest src/modules/appointments/services/appointments.service.spec.ts`.
- [ ] 2.3 Agregar un test de reprogramación con solo `newStartTime`, que verifique que `update` recibe la `date` original y la hora nueva. Verificar que pasa con el mismo comando.
- [ ] 2.4 Confirmar que en `appointments.service.spec.ts` no quedan `TODO` de tests pendientes (`grep -n TODO`).

## 3. Validación del CI

- [ ] 3.1 Correr `npm run lint:check`, `npm run build` y `npm test`, y verificar que todos pasan.
- [ ] 3.2 Correr `npm run test:db:up`, `npm run test:integration` y `npm run test:db:down`, y verificar que los integration tests pasan.
- [ ] 3.3 Verificar con `git diff --stat main` que el diff solo contiene los dos `*.spec.ts` y los artefactos de OpenSpec.

## Workflow follow-up

- Abrir el PR que cierra #43 cuando el usuario lo pida.
- Después del merge, archivar el cambio y verificar que #43 quedó cerrado.
