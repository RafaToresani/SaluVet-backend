## MODIFIED Requirements

### Requirement: Brechas explícitas
El documento SHALL listar dónde el código actual no cumple la estructura objetivo, con archivo y línea, y aclarar que la corrección va en tickets aparte.

#### Scenario: Brecha citada
- **WHEN** se lee la sección de brechas
- **THEN** cada brecha tiene una ruta verificable (por ejemplo, `src/common/interceptors/response.interceptor.ts:20` para el `message` fijo del envelope)

## ADDED Requirements

### Requirement: Módulos existentes alineados
Todo módulo de `src/modules/` SHALL cumplir la estructura objetivo: carpetas `controllers/`, `services/`, `dtos/` y `mappers/`, y nombres de archivo y de clase de DTO al estilo de los schematics de Nest. `src/common/` SHALL NOT tener mappers ni importar de `src/modules/`. El documento SHALL NOT listar como brecha nada de esto.

#### Scenario: Common no depende de modules
- **WHEN** se buscan imports de `modules/` en los archivos de `src/common/`
- **THEN** no hay ninguno, y `src/common/mappers/` no existe

#### Scenario: Mapper en su módulo
- **WHEN** se busca el mapper de mascotas
- **THEN** está en `src/modules/pets/mappers/pet.mapper.ts`

#### Scenario: Carpetas obligatorias
- **WHEN** se listan las carpetas de cada módulo de `src/modules/`, `auth` incluido
- **THEN** cada uno tiene `controllers/`, `services/`, `dtos/` y `mappers/`, y ninguno tiene `dto/`

#### Scenario: DTO de alta
- **WHEN** se busca el DTO de alta de una mascota
- **THEN** es la clase `CreatePetDto` en `src/modules/pets/dtos/create-pet.dto.ts`

#### Scenario: Seed en el módulo dueño
- **WHEN** la app arranca con la tabla de servicios clínicos vacía
- **THEN** carga el seed desde `clinical-services/seeds/` dentro de `dist/`, y `src/common/seeds/` no existe

#### Scenario: Brechas cerradas
- **WHEN** se lee la sección de brechas de `docs/architecture.md`
- **THEN** no lista mappers en `common`, `dto/`, nombres de DTO, nombres de mapper, `common/interfaces/` ni el seed
