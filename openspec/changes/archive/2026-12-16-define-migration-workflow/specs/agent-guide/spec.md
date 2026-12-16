# Spec Delta

## MODIFIED Requirements

### Requirement: Límites explícitos
`AGENTS.md` SHALL declarar qué un agente no debe hacer sin pedido explícito: modificar `.env`, `generated/` y `dist/`, hacer push o merge, generar una migración riesgosa y agregar una migración a la lista de revisadas. Una migración es riesgosa si borra o renombra tablas o columnas, cambia un tipo, agrega una columna obligatoria sin default o modifica datos existentes.

#### Scenario: Archivos generados
- **WHEN** un agente lee la sección de límites
- **THEN** sabe que `.env`, `generated/` y `dist/` no se editan a mano

#### Scenario: Cambio de schema riesgoso
- **WHEN** un agente necesita un cambio de schema que borra una columna para implementar una tarea
- **THEN** pregunta al usuario antes de generar la migración, y explica qué datos se pierden o qué puede fallar

#### Scenario: Confirmar una migración riesgosa
- **WHEN** el control de migraciones riesgosas falla por una migración que generó el agente
- **THEN** el agente no la agrega a la lista de revisadas sin el OK del usuario
