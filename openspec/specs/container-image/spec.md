# container-image Specification

## Purpose

Empaquetar el backend como una imagen de container reproducible, mínima y sin privilegios, que se configura solo con variables de entorno y puede desplegarse en plataformas que ejecutan containers, como Render.

## Requirements

### Requirement: Imagen construible desde el repositorio
El proyecto SHALL poder empaquetarse como una imagen de container construida solo con los archivos versionados del repositorio, sin pasos manuales previos. La imagen SHALL usar la misma versión mayor de Node que declara el proyecto.

#### Scenario: Build en un clon limpio
- **WHEN** se construye la imagen en un clon limpio del repositorio, donde no existen `dist/` ni `generated/`
- **THEN** el build termina con éxito
- **AND** la imagen incluye la aplicación compilada y el cliente de Prisma generado

#### Scenario: Archivos locales no entran a la imagen
- **WHEN** existen en la máquina de quien construye un `.env`, un `node_modules/`, un `dist/` o un `generated/` locales
- **THEN** ninguno de ellos forma parte del contexto de build ni de la imagen resultante

### Requirement: Imagen final mínima
La imagen final SHALL contener solo lo necesario para ejecutar la aplicación. No SHALL incluir dependencias de desarrollo, código fuente TypeScript, tests ni herramientas de build.

#### Scenario: Sin dependencias de desarrollo
- **WHEN** se inspecciona el contenido de la imagen final
- **THEN** no están instaladas las dependencias de desarrollo del proyecto

### Requirement: Ejecución sin privilegios
El proceso de la aplicación dentro del container SHALL correr con un usuario distinto de root.

#### Scenario: Usuario del proceso
- **WHEN** el container está en ejecución
- **THEN** el proceso de la aplicación corre con un usuario sin privilegios

### Requirement: Configuración solo por entorno
La imagen SHALL configurarse únicamente con variables de entorno en tiempo de ejecución. No SHALL contener credenciales ni valores de entorno propios de un ambiente. El puerto de escucha SHALL ser el de la variable `PORT` cuando está definida.

#### Scenario: Arranque con variables válidas
- **WHEN** se ejecuta el container con las variables de entorno obligatorias válidas y una base PostgreSQL accesible
- **THEN** la aplicación arranca y responde requests HTTP en el puerto indicado por `PORT`

#### Scenario: Arranque sin variables obligatorias
- **WHEN** se ejecuta el container sin alguna variable de entorno obligatoria
- **THEN** la aplicación no arranca
- **AND** el error indica qué variable falta, como cuando se ejecuta fuera del container

#### Scenario: Sin secretos en la imagen
- **WHEN** se inspeccionan las capas de la imagen
- **THEN** no contienen un archivo `.env` ni valores de `JWT_SECRET`, `DATABASE_URL` o credenciales de superadmin
