# database-migrations Specification

## Purpose

Definir cómo se crean, revisan y aplican las migraciones del schema de la base, y qué controles automáticos impiden que un cambio de schema sin migración o una migración riesgosa sin revisar se integren sin que nadie lo vea.

## Requirements

### Requirement: Comandos del flujo de migraciones
El proyecto SHALL ofrecer un comando para crear una migración en desarrollo y otro para aplicar las migraciones pendientes en un entorno que no es de desarrollo. El comando de aplicación MUST aplicar solo migraciones existentes: no genera migraciones nuevas ni borra la base.

#### Scenario: Crear una migración en desarrollo
- **WHEN** un desarrollador cambia `schema.prisma` y corre el comando de creación con un nombre
- **THEN** se genera una carpeta nueva en `prisma/migrations/` con el SQL del cambio y se aplica a su base local

#### Scenario: Aplicar migraciones pendientes
- **WHEN** se corre el comando de aplicación contra una base con migraciones pendientes
- **THEN** se aplican las pendientes en orden y los datos existentes se conservan

#### Scenario: Base al día
- **WHEN** se corre el comando de aplicación contra una base sin migraciones pendientes
- **THEN** termina sin cambios en la base

### Requirement: Schema cubierto por las migraciones
El proyecto SHALL ofrecer un control que falla si `schema.prisma` describe una base distinta de la que resulta de aplicar todas las migraciones del repositorio. El mensaje de error MUST indicar cómo generar la migración que falta.

#### Scenario: Cambio de schema sin migración
- **WHEN** se agrega un campo a un modelo de `schema.prisma` sin generar su migración y se corre el control
- **THEN** el control termina con código distinto de cero e indica que falta una migración

#### Scenario: Schema y migraciones coinciden
- **WHEN** cada cambio de `schema.prisma` tiene su migración y se corre el control
- **THEN** el control termina con código cero

### Requirement: Migraciones riesgosas revisadas
El proyecto SHALL ofrecer un control, sin base de datos, que falla si una migración es riesgosa y no figura en la lista de migraciones revisadas. Es riesgosa si su SQL trae advertencias de Prisma o borra una tabla, una columna o una primary key.

#### Scenario: Migración que borra una columna sin revisar
- **WHEN** una migración contiene `DROP COLUMN` y no figura en la lista de revisadas
- **THEN** el control termina con código distinto de cero y nombra la migración y el motivo

#### Scenario: Migración con advertencias de Prisma sin revisar
- **WHEN** una migración contiene el bloque de advertencias que Prisma escribe al generarla y no figura en la lista de revisadas
- **THEN** el control termina con código distinto de cero y nombra la migración

#### Scenario: Migración riesgosa revisada
- **WHEN** una migración riesgosa figura en la lista de revisadas con un motivo
- **THEN** el control no la reporta

#### Scenario: Migración sin riesgos
- **WHEN** una migración solo crea tablas o agrega columnas opcionales
- **THEN** el control no la reporta, aunque no figure en la lista

### Requirement: Lista de migraciones revisadas
Cada entrada de la lista de migraciones revisadas SHALL nombrar una migración existente e incluir un motivo no vacío. El control de migraciones riesgosas MUST fallar si una entrada no cumple alguna de las dos condiciones.

#### Scenario: Entrada sin motivo
- **WHEN** la lista tiene una entrada con el motivo vacío
- **THEN** el control termina con código distinto de cero y nombra la entrada

#### Scenario: Entrada de una migración inexistente
- **WHEN** la lista nombra una carpeta que no existe en `prisma/migrations/`
- **THEN** el control termina con código distinto de cero y nombra la entrada

### Requirement: Migraciones integradas inmutables
Una migración que ya está en `main` SHALL considerarse inmutable: un cambio posterior de schema MUST llegar en una migración nueva. La confirmación de una migración riesgosa MUST hacerse fuera de su archivo SQL, para no alterar una migración ya aplicada.

#### Scenario: Confirmar una migración existente
- **WHEN** se confirma como revisada una migración que ya está aplicada en alguna base
- **THEN** su archivo `migration.sql` no cambia

### Requirement: Flujo documentado
La documentación del proyecto SHALL explicar cuándo usar cada comando de migración, que una migración integrada no se edita, cómo confirmar una migración riesgosa y cómo correr los controles en local.

#### Scenario: Desarrollador nuevo
- **WHEN** un desarrollador busca cómo cambiar el schema
- **THEN** el README o `docs/` le indican qué comando usar para crear la migración y cómo verificarla antes de abrir el pull request
