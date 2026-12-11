# architecture-guide Specification

## Purpose

Describir en un solo documento cómo está organizado el proyecto, cómo debe organizarse el código nuevo y por qué, para que los cambios estructurales no partan de adivinar la intención.

## Requirements

### Requirement: Documento de arquitectura
El repo SHALL tener `docs/architecture.md`, en español con términos técnicos en inglés. `AGENTS.md` SHALL enlazarlo con una frase de "leer cuando...", sin repetir su contenido, y SHALL seguir con 100 líneas o menos.

#### Scenario: Un agente va a crear o mover archivos
- **WHEN** se lee el índice de referencias de `AGENTS.md`
- **THEN** hay un enlace a `docs/architecture.md` que indica leerlo antes de crear un módulo o cambiar la estructura

#### Scenario: Enlace desde conventions
- **WHEN** se sigue la mención a `docs/architecture.md` de `docs/conventions.md`
- **THEN** el archivo existe

#### Scenario: Límite de la guía
- **WHEN** se cuenta `wc -l AGENTS.md` tras el cambio
- **THEN** no supera 100

### Requirement: Estructura actual
El documento SHALL describir las carpetas de primer nivel del proyecto con su propósito, y el recorrido de un request por el pipeline global.

#### Scenario: Carpetas de primer nivel
- **WHEN** se lee la sección de estructura actual
- **THEN** describe `src/modules/`, `src/common/`, `src/config/`, `prisma/`, `test/integration/` y `generated/`, y dice cuáles no se editan a mano

#### Scenario: Recorrido de un request
- **WHEN** se lee la sección de capas
- **THEN** describe en orden el prefijo de rutas, los guards, la validación, el controller, el service, el acceso a datos, la envoltura de la respuesta y el manejo de errores

### Requirement: Estructura objetivo por módulo
El documento SHALL fijar la estructura que debe seguir todo módulo nuevo o tocado: carpetas obligatorias, carpetas opcionales solo con contenido y nombres de archivo en kebab-case con sufijo por rol.

#### Scenario: Módulo nuevo
- **WHEN** se crea un módulo
- **THEN** tiene `controllers/`, `services/`, `dtos/` y `mappers/`, y agrega `types/`, `enums/`, `constants/` o `utils/` solo si tienen contenido

#### Scenario: Nombre de un DTO
- **WHEN** se crea el DTO de alta de una mascota
- **THEN** se llama `create-pet.dto.ts`, no `petForCreationDto.dto.ts`

#### Scenario: Enum de dominio
- **WHEN** un módulo necesita un rol, estado, especie, género o día
- **THEN** usa el enum de `generated/prisma` y no crea uno propio en `enums/`

### Requirement: Dirección de las dependencias
El documento SHALL establecer que `src/common/` no importa de `src/modules/` y que cada módulo es dueño de sus mappers, tipos y errores.

#### Scenario: Mapper de un módulo
- **WHEN** se necesita convertir una entidad de Prisma a su response
- **THEN** el mapper vive en `mappers/` del módulo dueño de la entidad, no en `src/common/`

### Requirement: Decisiones registradas
El documento SHALL registrar cada decisión de arquitectura con contexto, decisión y consecuencias. Toda decisión que no confirmó su autor SHALL marcarse como inferida.

#### Scenario: Decisión sin confirmar
- **WHEN** el documento explica por qué se eligió el ORM, la base o el envelope de respuesta
- **THEN** la marca como inferida y no la presenta como intención confirmada

### Requirement: Brechas explícitas
El documento SHALL listar dónde el código actual no cumple la estructura objetivo, con archivo y línea, y aclarar que la corrección va en tickets aparte.

#### Scenario: Brecha citada
- **WHEN** se lee la sección de brechas
- **THEN** cada brecha tiene una ruta verificable (por ejemplo, `src/common/interceptors/response.interceptor.ts:20` para el `message` fijo del envelope)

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
