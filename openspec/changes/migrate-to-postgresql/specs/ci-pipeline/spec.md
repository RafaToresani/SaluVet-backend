# Spec Delta

## MODIFIED Requirements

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
