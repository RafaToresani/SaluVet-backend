# Spec Delta

## Purpose

Describir en un solo documento cómo está organizado el proyecto, cómo debe organizarse el código nuevo y por qué, para que los cambios estructurales no partan de adivinar la intención.

## ADDED Requirements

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
- **THEN** cada brecha tiene una ruta verificable (por ejemplo, `src/common/mappers/pet.mapper.ts:2` importa de `src/modules/`)

### Requirement: Sin cambios fuera de la documentación
El cambio SHALL NOT modificar `src/`, `prisma/`, ni la configuración de build, lint o CI.

#### Scenario: Diff del cambio
- **WHEN** se compara la rama con `main`
- **THEN** solo hay cambios en `docs/`, `AGENTS.md` y `openspec/`
