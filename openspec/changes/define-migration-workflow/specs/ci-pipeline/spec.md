# Spec Delta

## ADDED Requirements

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
