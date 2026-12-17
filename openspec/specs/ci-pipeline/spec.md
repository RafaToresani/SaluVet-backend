# ci-pipeline Specification

## Purpose

Validar de forma automática, en un runner limpio, que el código compila, respeta el lint y pasa los tests unitarios antes de integrarse a las ramas principales.

## Requirements

### Requirement: Lint de solo lectura
El proyecto SHALL ofrecer un comando de lint que solo reporta problemas y no modifica ningún archivo. El comando de lint existente que aplica correcciones SHALL mantener su comportamiento.

#### Scenario: Lint reporta sin modificar archivos
- **WHEN** se ejecuta `npm run lint:check` sobre un working tree con errores de lint corregibles
- **THEN** el comando termina con código distinto de cero
- **AND** `git status` no muestra ningún archivo modificado por el comando

#### Scenario: Lint sin errores
- **WHEN** se ejecuta `npm run lint:check` sobre código sin errores de lint
- **THEN** el comando termina con código cero

#### Scenario: El comando de corrección se mantiene
- **WHEN** se ejecuta `npm run lint`
- **THEN** ESLint aplica las correcciones automáticas sobre los archivos

### Requirement: Pipeline ante cambios de código
El sistema SHALL ejecutar el pipeline de CI en cada pull request y en cada push a `main` y `develop`.

#### Scenario: Pull request abierto o actualizado
- **WHEN** se abre o se actualiza un pull request
- **THEN** se ejecuta el pipeline de CI sobre el código del pull request

#### Scenario: Push a una rama principal
- **WHEN** se hace push a `main` o a `develop`
- **THEN** se ejecuta el pipeline de CI

### Requirement: Pasos del pipeline
El pipeline SHALL partir de un runner limpio e ejecutar, en este orden: instalación de dependencias desde el lockfile, generación del cliente de Prisma, lint de solo lectura, build y tests unitarios. Los tests unitarios SHALL ejecutarse sin base de datos.

#### Scenario: Cliente de Prisma disponible
- **WHEN** el pipeline llega al build y a los tests en un runner limpio
- **THEN** el cliente generado de Prisma ya existe, aunque `generated/prisma` no esté en el repositorio

#### Scenario: Un paso falla
- **WHEN** falla el lint, el build o los tests
- **THEN** el pipeline termina en rojo y los pasos siguientes no se ejecutan

#### Scenario: Todos los pasos pasan
- **WHEN** lint, build y tests terminan con éxito
- **THEN** el pipeline termina en verde

#### Scenario: Sin base de datos
- **WHEN** el pipeline ejecuta los tests unitarios
- **THEN** no requiere ningún servicio de base de datos

### Requirement: Fallos visibles
El pipeline SHALL reportar los fallos de lint y de tests como fallo del pipeline. Ningún paso SHALL ignorar su resultado.

#### Scenario: Fallos preexistentes
- **WHEN** existen errores de lint o tests que fallan en el código
- **THEN** el pipeline termina en rojo y no oculta el fallo

### Requirement: Fin de línea consistente
El repositorio SHALL normalizar los fines de línea a LF, de modo que el resultado del lint sea el mismo en Windows y en Linux.

#### Scenario: Checkout en Windows
- **WHEN** un archivo de texto se descarga en una máquina Windows con `core.autocrlf=true`
- **THEN** `npm run lint:check` no reporta errores de `prettier/prettier` por retornos de carro

#### Scenario: Checkout en el runner
- **WHEN** el pipeline descarga el código en el runner
- **THEN** los archivos de texto tienen fin de línea LF

### Requirement: Versión de Node del pipeline
El pipeline SHALL ejecutar todos sus pasos con la versión de Node declarada por el proyecto, sin repetir ese valor en el workflow.

#### Scenario: Pipeline con la versión declarada
- **WHEN** el pipeline prepara el entorno de Node
- **THEN** la versión instalada coincide con la declarada en `.nvmrc`

#### Scenario: Cambio de versión declarada
- **WHEN** se actualiza `.nvmrc` a otra versión
- **THEN** el pipeline usa la nueva versión sin modificar el workflow

### Requirement: Tests de integración en el pipeline
El pipeline SHALL ejecutar los tests de integración en un job propio que dispone de un servicio PostgreSQL, en las mismas condiciones de disparo que el resto del pipeline. El job de lint, build y tests unitarios SHALL seguir sin requerir base de datos.

#### Scenario: Job de integración
- **WHEN** se abre o actualiza un pull request
- **THEN** corre un job con un servicio PostgreSQL que genera el cliente de Prisma, aplica las migraciones y ejecuta los tests de integración

#### Scenario: Fallo de integración
- **WHEN** falla un test de integración
- **THEN** el pipeline termina en rojo

#### Scenario: Job unitario sin base
- **WHEN** corre el job de lint, build y tests unitarios
- **THEN** no depende de ningún servicio de base de datos

### Requirement: Controles de migraciones en el pipeline
El pipeline SHALL correr el control de migraciones riesgosas en el job que no usa base de datos, y el control de schema cubierto por las migraciones en el job de integración, antes de los tests de integración. Si cualquiera de los dos falla, el pipeline MUST terminar en rojo.

#### Scenario: Migración riesgosa sin revisar en un pull request
- **WHEN** un pull request agrega una migración que borra una columna y no la agrega a la lista de revisadas
- **THEN** el job sin base de datos termina en rojo

#### Scenario: Schema sin migración en un pull request
- **WHEN** un pull request cambia `schema.prisma` sin agregar la migración correspondiente
- **THEN** el job de integración termina en rojo antes de correr los tests de integración

#### Scenario: Migraciones en orden
- **WHEN** un pull request no tiene migraciones riesgosas sin revisar y el schema coincide con las migraciones
- **THEN** los dos controles pasan y el pipeline sigue con los pasos siguientes

#### Scenario: Job sin base de datos
- **WHEN** corre el control de migraciones riesgosas
- **THEN** no depende de ningún servicio de base de datos
