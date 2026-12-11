## ADDED Requirements

### Requirement: Nombres y ubicación de archivos
Reglas de lint en `error` SHALL rechazar en `src/` y `test/` todo archivo `.ts` o carpeta cuyo nombre no esté en kebab-case, sin contar los sufijos de rol (`.dto`, `.spec`, etc.). También SHALL rechazar todo `*.dto.ts` fuera de una carpeta `dtos/` y todo `*.mapper.ts` fuera de una carpeta `mappers/`. El código existente SHALL cumplirlas sin silenciadores.

#### Scenario: Archivo en camelCase falla el lint
- **WHEN** un archivo de `src/` o `test/` se llama, por ejemplo, `petForCreationDto.dto.ts`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de nombres de archivo

#### Scenario: Carpeta fuera de kebab-case falla el lint
- **WHEN** una carpeta de `src/` o `test/` se llama, por ejemplo, `clinicalServices`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de nombres de carpeta

#### Scenario: DTO fuera de dtos/ falla el lint
- **WHEN** un `*.dto.ts` está en `dto/` o en otra carpeta que no es `dtos/`
- **THEN** `npm run lint:check` termina con código distinto de cero

#### Scenario: Mapper fuera de mappers/ falla el lint
- **WHEN** un `*.mapper.ts` está en `src/common/` o en otra carpeta que no es `mappers/`
- **THEN** `npm run lint:check` termina con código distinto de cero

#### Scenario: Nombres válidos permitidos
- **WHEN** un archivo se llama `create-pet.dto.ts`, `pets.controller.spec.ts` o `auth-login.int-spec.ts`
- **THEN** las reglas no lo reportan

#### Scenario: Código existente cumple
- **WHEN** se ejecuta `npm run lint:check` sobre el repositorio después del cambio
- **THEN** termina con código cero
- **AND** no hay directivas `eslint-disable` agregadas para silenciar las reglas
