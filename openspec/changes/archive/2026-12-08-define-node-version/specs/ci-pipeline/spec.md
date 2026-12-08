## ADDED Requirements

### Requirement: Versión de Node del pipeline
El pipeline SHALL ejecutar todos sus pasos con la versión de Node declarada por el proyecto, sin repetir ese valor en el workflow.

#### Scenario: Pipeline con la versión declarada
- **WHEN** el pipeline prepara el entorno de Node
- **THEN** la versión instalada coincide con la declarada en `.nvmrc`

#### Scenario: Cambio de versión declarada
- **WHEN** se actualiza `.nvmrc` a otra versión
- **THEN** el pipeline usa la nueva versión sin modificar el workflow
