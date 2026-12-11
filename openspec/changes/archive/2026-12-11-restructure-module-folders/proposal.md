# Proposal

Ticket: [#67](https://github.com/RafaToresani/SaluVet-backend/issues/67) · Rama: `chore-67/restructure-module-folders`

## Why

`docs/architecture.md` fija una estructura objetivo por módulo, pero el código existente no la cumple. Las brechas están listadas en esa doc. Por ejemplo, los mappers viven en `src/common/` e importan de `src/modules/`, al revés de la dirección de dependencias. Además, las carpetas y los nombres de archivo son inconsistentes. Mientras eso siga así, el código nuevo no tiene un ejemplo coherente para copiar, y ningún sensor impide que la inconsistencia vuelva.

## What Changes

- **Mappers:** mover los 7 archivos de `src/common/mappers/` a `mappers/` del módulo dueño, con nombre en singular `<entidad>.mapper.ts`.
  - `medical-records.mappers.ts` se parte en `medical-record.mapper.ts` y `vaccine.mapper.ts`.
  - `schedule.mappers.ts` se parte en `schedule-config.mapper.ts` y `schedule-config-day.mapper.ts`.
  - `auth` suma `mappers/auth.mapper.ts`, que arma el `AuthResponse`.
  - Se borra `src/common/mappers/`.
- **Carpetas:** `dto/` pasa a `dtos/` en `users` y `clinical-services`.
- **DTOs:** renombrar archivos y clases al estilo de los schematics de Nest. Por ejemplo, `petForCreationDto.dto.ts` / `PetForCreationDto` pasa a `create-pet.dto.ts` / `CreatePetDto`. El mapeo completo está en `design.md`.
- **Otros archivos en camelCase de `common`:** `metaQueryDto.dto.ts` pasa a `pagination/dtos/meta-query.dto.ts` y `buildPaginatedResponse.ts` a `build-paginated-response.ts`.
- **Tipos de `common`:** `src/common/interfaces/` pasa a `src/common/types/`.
- **Seed:** `src/common/seeds/clinical-services.json` pasa a `src/modules/clinical-services/seeds/`. Se ajustan el path de `app.module.ts` y el asset de `nest-cli.json`.
- **Sensor:** en un commit aparte, agregar `eslint-plugin-check-file` en `error` para que el lint rechace:
  - archivos y carpetas que no estén en kebab-case en `src/` y `test/`;
  - un `*.dto.ts` fuera de `dtos/`;
  - un `*.mapper.ts` fuera de `mappers/`.
- **Docs:**
  - `docs/architecture.md`: actualizar "Estructura actual" y quitar las 6 brechas que se cierran. Queda solo la del envelope.
  - `docs/conventions.md`: sumar el sensor a la tabla de enforcement.

**Sin cambio de comportamiento:** rutas, payloads y respuestas HTTP quedan iguales. En Swagger cambian los nombres de los schemas de los DTOs renombrados. Es aceptable porque todavía no hay frontend que consuma el OpenAPI.

**Fuera de alcance:**
- Barrels (#60).
- Renombrar las funciones de los mappers.
- El envelope en Swagger.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `architecture-guide`: el ejemplo del requisito "Brechas explícitas" (`src/common/mappers/pet.mapper.ts:2`) deja de existir. Se agrega que los módulos existentes cumplen la estructura objetivo.
- `lint-compliance`: se agrega "Nombres y ubicación de archivos": un archivo o carpeta fuera de kebab-case, o un DTO o mapper fuera de su carpeta, hace fallar el lint.
- `code-conventions`: se agrega que `docs/conventions.md` documenta el enforcement de nombres de archivo.

## Impact

- **Código:** unos 60 archivos de `src/` y 2 mocks de `test/mocks/`. Son movimientos y renames, más las actualizaciones de imports y de nombres de clase.
- **Config:** `nest-cli.json` (asset del seed), `eslint.config.mjs` y `package.json`, que suma `eslint-plugin-check-file` como devDependency.
- **Docs:** `docs/architecture.md` y `docs/conventions.md`.
- **API:** los endpoints no cambian. Los nombres de los schemas de Swagger sí, y no hay consumidores.
