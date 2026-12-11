# Tasks

Línea base de `npm test`: 286 tests en 17 suites, todos en verde. Cada grupo termina en un commit (o varios) que pasa `npm run build`, `npm test` (línea base) y `npm run lint:check`. Los movimientos se hacen con `git mv`. Después de cada grupo, correr `npx prettier --write` sobre los archivos tocados.

## 1. Mappers a cada módulo

- [x] 1.1 Mover con `git mv` `pet.mapper.ts`, `user.mapper.ts`, `owner.mappers.ts` (pasa a `owner.mapper.ts`), `clinical-service.mappers.ts` (pasa a `clinical-service.mapper.ts`) y `appointments.mappers.ts` (pasa a `appointment.mapper.ts`) a `mappers/` de su módulo, según la tabla de design.md. Actualizar los imports de los archivos movidos y de quienes los usan. Verificar con build, tests y lint.
- [x] 1.2 Partir `medical-records.mappers.ts` en `medical-records/mappers/medical-record.mapper.ts` y `vaccine.mapper.ts`, y `schedule.mappers.ts` en `schedule/mappers/schedule-config.mapper.ts` y `schedule-config-day.mapper.ts`, sin cambiar la lógica. Borrar `src/common/mappers/`. Verificar que `grep -rn "modules/" src/common` no devuelve nada, y correr build, tests y lint.
- [x] 1.3 Crear `auth/mappers/auth.mapper.ts` con `toAuthResponse(accessToken)` y usarlo en `AuthService.login`. Sumar un spec `auth.mapper.spec.ts` que verifique el `AuthResponse`. Verificar con `npm test` (línea base + el nuevo test) y lint.

## 2. Carpetas y nombres de DTOs

- [x] 2.1 `git mv` de `users/dto/` a `users/dtos/` y de `clinical-services/dto/` a `clinical-services/dtos/`. Actualizar los imports. Verificar con `find src -type d -name dto`, que no devuelve nada, y con build y tests.
- [x] 2.2 Renombrar los archivos y las clases de DTO de `appointments`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule` y `users` según la tabla de design.md, un commit por módulo. Actualizar imports, usos y los mocks de `test/mocks/`. Verificar en cada commit con build, tests y lint.
- [x] 2.3 En `common/utils/pagination/`, mover `metaQueryDto.dto.ts` a `dtos/meta-query.dto.ts` y renombrar `buildPaginatedResponse.ts` a `build-paginated-response.ts`. Actualizar los imports, incluido `test/mocks/owner/owners.mock.ts`. Verificar con build y tests.
- [ ] 2.4 Verificar que `grep -rnE "ForCreationDto|ForUpdateDto|ForSearchDto|Dto\.dto" src test` no devuelve nada, y que `find src test -name "*[A-Z]*.ts"` tampoco.

## 3. Common y seed

- [ ] 3.1 `git mv src/common/interfaces src/common/types` y actualizar los 3 imports. Verificar con build y tests.
- [ ] 3.2 Mover el seed a `src/modules/clinical-services/seeds/clinical-services.json`. Ajustar el `include` de `nest-cli.json` y el `path.join` de `app.module.ts`. Verificar que tras `npm run build` existe `dist/modules/clinical-services/seeds/clinical-services.json` y no existe `dist/common/seeds/`.

## 4. Documentación

- [ ] 4.1 En `docs/architecture.md`, actualizar "Estructura actual": `common` deja de listar `interfaces`, `mappers` y `seeds`, y pasa a listar `types`. Quitar de Brechas las 6 filas cerradas; queda solo la del envelope. Verificar con `grep -n "restructure-module-folders\|common/mappers\|common/seeds" docs/architecture.md`, que no devuelve nada.

## 5. Sensor de lint (commit aparte)

- [ ] 5.1 `npm i -D eslint-plugin-check-file` y configurar en `eslint.config.mjs`, en `error`, `filename-naming-convention`, `folder-naming-convention` y `folder-match-with-fex`, como dice design.md. Verificar que `npm run lint:check` termina en cero.
- [ ] 5.2 Probar el sensor con archivos temporales: `src/modules/pets/dtos/petForCreationDto.dto.ts`, `src/modules/pets/dto/x.dto.ts`, `src/common/x.mapper.ts` y una carpeta `src/modules/fooBar/` tienen que fallar, y `create-pet.dto.ts` no. Borrar los temporales y verificar con `git status` que no queda ninguno.
- [ ] 5.3 En `docs/conventions.md`, sumar a la tabla de enforcement una fila para nombres y ubicación de archivos (`eslint-plugin-check-file`, `error`), con un enlace a `docs/architecture.md` y sin copiar la estructura. Verificar leyendo la tabla.

## 6. Validar

- [ ] 6.1 `openspec validate restructure-module-folders --strict`.
- [ ] 6.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test` (línea base más el test de 1.3) y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.
- [ ] 6.3 Verificar que `grep -rn "eslint-disable" src test` no devuelve nada.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #67 quedó cerrado.
