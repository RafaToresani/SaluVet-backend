# database-connection Specification

## Purpose

Garantizar que la aplicación accede a la base con un único cliente y un único pool de conexiones, compartido por todos los módulos, para no desperdiciar conexiones ni agotar el límite del servidor.

## Requirements

### Requirement: Un único cliente de base de datos
La aplicación SHALL crear un solo cliente de base de datos al arrancar, y todos los módulos que acceden a la base SHALL usar esa misma instancia.

#### Scenario: Arranque de la aplicación
- **WHEN** la aplicación completa termina de inicializarse
- **THEN** existe exactamente una instancia del cliente de base de datos en el contenedor de dependencias

#### Scenario: Tests de integración y services comparten el cliente
- **WHEN** un test de integración obtiene el cliente de base de datos desde la aplicación
- **THEN** es la misma instancia que usan los services de los módulos de dominio

### Requirement: Declaración única del cliente
El cliente de base de datos SHALL declararse en un único lugar de la aplicación. Ningún módulo de dominio MUST declararlo en sus propios providers: lo recibe por inyección.

#### Scenario: Revisión de los módulos
- **WHEN** se buscan las declaraciones del cliente de base de datos en los `providers` de `src/`
- **THEN** solo aparece en el módulo dedicado al cliente

#### Scenario: Módulo nuevo que usa la base
- **WHEN** se crea un módulo cuyo service inyecta el cliente de base de datos
- **THEN** el service lo recibe sin que el módulo lo declare ni lo importe

### Requirement: Cierre de la conexión
Al cerrar la aplicación, el cliente de base de datos SHALL desconectarse una sola vez y liberar su pool.

#### Scenario: Cierre en tests de integración
- **WHEN** un test de integración cierra la aplicación con `app.close()`
- **THEN** la conexión se cierra y el proceso de Jest no queda colgado por conexiones abiertas
