# Design

## Context

- La estructura objetivo y las brechas están en `docs/architecture.md`. El porqué del cambio está en proposal.md.
- El build deja `app.module.js` en `dist/`. `nest-cli.json` copia `common/seeds/*.json` (relativo a `sourceRoot: src`) a `dist/common/seeds/`, y `app.module.ts` lo lee con `path.join(__dirname, 'common', 'seeds', ...)`. Como `deleteOutDir` está en `true`, no quedan carpetas viejas en `dist/`.
- Hay 2 mocks de `test/mocks/` que importan DTOs por ruta (`pets.mock.ts`, `owners.mock.ts`). Todos los archivos de `test/` ya están en kebab-case.
- Línea base de `npm test`: 286 tests en 17 suites, todos en verde.

## Goals / Non-Goals

**Goals:**
- Que cada commit compile y pase los tests, así la review se puede hacer commit por commit.
- Que el diff de cada movimiento sea un rename, con `git mv`, para conservar el historial.

**Non-Goals:**
- Cambiar la lógica de los mappers o de los DTOs, sus validaciones o sus decoradores de Swagger.
- Renombrar las funciones de los mappers, como `petToPetResponse`.
- Barrels (#60).

## Decisions

### Mapeo de archivos y clases

| Antes | Después |
|---|---|
| `common/mappers/appointments.mappers.ts` | `modules/appointments/mappers/appointment.mapper.ts` |
| `common/mappers/clinical-service.mappers.ts` | `modules/clinical-services/mappers/clinical-service.mapper.ts` |
| `common/mappers/medical-records.mappers.ts` | `modules/medical-records/mappers/medical-record.mapper.ts` + `vaccine.mapper.ts` |
| `common/mappers/owner.mappers.ts` | `modules/owners/mappers/owner.mapper.ts` |
| `common/mappers/pet.mapper.ts` | `modules/pets/mappers/pet.mapper.ts` |
| `common/mappers/schedule.mappers.ts` | `modules/schedule/mappers/schedule-config.mapper.ts` + `schedule-config-day.mapper.ts` |
| `common/mappers/user.mapper.ts` | `modules/users/mappers/user.mapper.ts` |
| — | `modules/auth/mappers/auth.mapper.ts` |
| `appointmentForCreationDto.dto.ts`: `AppointmentForCreationDto`, `AppointmentServicesForCreationDto` | `create-appointment.dto.ts`: `CreateAppointmentDto`, `CreateAppointmentServiceDto` |
| `rescheduleAppointmentDto.dto.ts` | `reschedule-appointment.dto.ts` (misma clase) |
| `clinicalServiceForCreationDto.dto.ts` / `ForUpdate` | `create-clinical-service.dto.ts` / `update-clinical-service.dto.ts`: `CreateClinicalServiceDto` / `UpdateClinicalServiceDto` |
| `medicalRecordForCreationDto.dto.ts`: `MedicalRecordForCreationDto`, `VaccineForCreationDto` | `create-medical-record.dto.ts`: `CreateMedicalRecordDto`, `CreateVaccineDto` |
| `medicalRecordForUpdateDto.dto.ts` | `update-medical-record.dto.ts`: `UpdateMedicalRecordDto` |
| `vaccineForUpdateDto.dto.ts` | `update-vaccine.dto.ts`: `UpdateVaccineDto` |
| `ownerForCreationDto` / `ForSearch` / `ForUpdate` | `create-owner.dto.ts` / `search-owner.dto.ts` / `update-owner.dto.ts`: `CreateOwnerDto` / `SearchOwnerDto` / `UpdateOwnerDto` |
| `petForCreationDto` / `ForUpdate` | `create-pet.dto.ts` / `update-pet.dto.ts`: `CreatePetDto` / `UpdatePetDto` |
| `scheduleConfigForUpdateDto.dto.ts`: `ScheduleConfigForUpdateDto`, `ScheduleConfigDayForUpdateDto` | `update-schedule-config.dto.ts`: `UpdateScheduleConfigDto`, `UpdateScheduleConfigDayDto` |
| `users/dto/getUsersQueryDto.dto.ts` | `users/dtos/get-users-query.dto.ts` (misma clase) |
| `users/dto/updatePasswordDto.dto.ts` | `users/dtos/update-password.dto.ts` (misma clase) |
| `users/dto/userForUpdateDto.dto.ts` | `users/dtos/update-user.dto.ts`: `UpdateUserDto` |
| `users/dto/userForUpdateDtoBySuperAdminDto.dto.ts` | `users/dtos/update-user-by-super-admin.dto.ts`: `UpdateUserBySuperAdminDto` |
| `common/utils/pagination/metaQueryDto.dto.ts` | `common/utils/pagination/dtos/meta-query.dto.ts` (misma clase) |
| `common/utils/pagination/buildPaginatedResponse.ts` | `common/utils/pagination/build-paginated-response.ts` |
| `common/interfaces/` | `common/types/` |
| `common/seeds/clinical-services.json` | `modules/clinical-services/seeds/clinical-services.json` |

- **Partir los mappers con dos entidades** (medical-records y schedule): cada response tiene su propio mapper y su propio archivo. Es el mismo criterio que ya separa `vaccine.response.ts` de `schedule-config-day.response.ts`.
- **`meta-query.dto.ts` va a `pagination/dtos/`:** si el sensor exige que todo `*.dto.ts` esté en `dtos/`, no puede haber excepciones en `common`. La alternativa era limitar la regla a `src/modules/`, pero así quedaba un hueco sin sensor.
- **`auth.mapper.ts`:** expone `toAuthResponse(accessToken: string): AuthResponse`. `auth` no mapea una entidad de Prisma sino un token, así que el nombre no sigue el patrón `<entidad>To<Response>`. `AuthService.login` lo usa en lugar del literal.
- **Los renames de clases van con los de archivos:** se hacen en el mismo commit por módulo. Así cada commit queda coherente y compila.

### Seed

Se usa `nest-cli.json` → `"include": "modules/clinical-services/seeds/*.json"`, y en `app.module.ts`, `path.join(__dirname, 'modules', 'clinical-services', 'seeds', 'clinical-services.json')`. Se descartó `resolveJsonModule` (era la opción B) porque toca el `tsconfig` y el usuario eligió la A.

### Sensor (`eslint-plugin-check-file`)

En `eslint.config.mjs`, con alcance sobre `src/**` y `test/**`:
- `check-file/filename-naming-convention`: `{ '**/*.ts': 'KEBAB_CASE' }` con `ignoreMiddleExtensions: true`. Así `pets.controller.spec.ts` y `auth-login.int-spec.ts` pasan.
- `check-file/folder-naming-convention`: `{ 'src/**/': 'KEBAB_CASE', 'test/**/': 'KEBAB_CASE' }`.
- `check-file/folder-match-with-fex`: `{ '*.dto.ts': '**/dtos/', '*.mapper.ts': '**/mappers/' }`.

Va en un commit aparte y último, para poder revertirlo solo si molesta. Compatibilidad: según `npm view`, la v3.3.2 pide `eslint >=9` como peer, y el proyecto usa ESLint 9.

### Orden de commits

1. Mappers: uno o pocos commits. Cada mapper va a su módulo, se actualizan los imports y se borra `common/mappers/`. Se suma `auth.mapper.ts`.
2. `dto/` → `dtos/` en `users` y `clinical-services`.
3. Renames de DTOs (archivo + clase), uno por módulo, más `common/utils/pagination`.
4. `common/interfaces/` → `common/types/`.
5. Seed.
6. Docs (`architecture.md`).
7. Sensor de lint + `conventions.md`.

Cada commit pasa `npm run build`, `npm test` y `npm run lint:check`.

## Risks / Trade-offs

- [Prettier reordena o reparte imports al cambiar la longitud de las rutas] → Correr `npx prettier --write` sobre los archivos tocados en cada commit. `lint:check` lo verifica.
- [El seed no se encuentra en runtime si el path y el asset no coinciden] → Tras el build, verificar que existe `dist/modules/clinical-services/seeds/clinical-services.json`. Correr los tests de integración, que levantan la app.
- [Renombrar clases con find/replace puede tocar nombres parecidos, como `UserForUpdateDto` dentro de `UserForUpdateDtoBySuperAdminDto`] → Reemplazar primero los nombres largos y verificar con `grep -rn "ForCreationDto\|ForUpdateDto\|ForSearchDto" src test`, que no tiene que devolver nada.
- [Cambian los nombres de los schemas de Swagger] → Aceptado: no hay frontend.
