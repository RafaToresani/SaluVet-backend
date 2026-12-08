# node-runtime Specification

## Purpose

Declarar una única versión de Node soportada por el proyecto y asegurar que el desarrollo local, el CI y los tipos de compilación la respeten.

## Requirements

### Requirement: Versión de Node declarada
El proyecto SHALL declarar la versión de Node soportada (Node 24) en un único lugar de referencia para herramientas de versionado (`.nvmrc`) y en los metadatos del paquete (`engines`), con el mismo valor.

#### Scenario: Selector de versión local
- **WHEN** un desarrollador usa un gestor de versiones de Node (por ejemplo `nvm use`) en la raíz del repo
- **THEN** se selecciona Node 24

#### Scenario: Metadatos del paquete
- **WHEN** se consulta `engines.node` en `package.json`
- **THEN** exige Node 24 o compatible dentro de la misma versión mayor

#### Scenario: Instalación con otra versión de Node
- **WHEN** se ejecuta `npm install` con una versión de Node fuera del rango de `engines`
- **THEN** npm emite una advertencia de versión no soportada

### Requirement: Tipos alineados con la versión de Node
Las definiciones de tipos de Node usadas en compilación SHALL corresponder a la versión mayor de Node soportada.

#### Scenario: Compilación con los tipos de Node 24
- **WHEN** se ejecuta `npm run build` con la versión de Node soportada
- **THEN** la compilación termina con éxito
