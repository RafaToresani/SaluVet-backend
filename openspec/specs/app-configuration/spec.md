# app-configuration Specification

## Purpose

Garantizar que toda la aplicación lee la configuración desde una única instancia compartida, para que ningún módulo trabaje con una copia que pueda divergir de la global.

## Requirements

### Requirement: Una única instancia de configuración
La aplicación SHALL crear una sola instancia del servicio de configuración, y todos los módulos que leen configuración SHALL usar esa misma instancia.

#### Scenario: Arranque de la aplicación
- **WHEN** la aplicación completa termina de inicializarse
- **THEN** existe exactamente una instancia del servicio de configuración en el contenedor de dependencias

#### Scenario: Un módulo de dominio lee la configuración
- **WHEN** un service de un módulo de dominio, como el de agenda, lee un valor de configuración
- **THEN** usa la misma instancia que obtiene la aplicación al arrancar y devuelve el mismo valor

### Requirement: Declaración única del servicio de configuración
El servicio de configuración SHALL declararse solo en el módulo de configuración global. Ningún módulo de dominio MUST declararlo en sus propios providers: lo recibe por inyección.

#### Scenario: Revisión de los módulos
- **WHEN** se buscan las declaraciones del servicio de configuración en los `providers` de `src/modules/`
- **THEN** no aparece en ningún módulo de dominio
