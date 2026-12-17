# Spec Delta

## MODIFIED Requirements

### Requirement: Base de datos de test aislada
Los tests de integración SHALL ejecutarse contra una base PostgreSQL propia, distinta de la de desarrollo, que se pueda crear y destruir con un comando. Los tests MUST negarse a correr contra una base cuyo nombre no indique que es de test.

#### Scenario: Levantar la base de test
- **WHEN** se ejecuta el comando documentado para levantar la base de test
- **THEN** hay un PostgreSQL escuchando en el puerto de test, listo para aceptar conexiones, sin tocar la base de desarrollo

#### Scenario: Base que no es de test
- **WHEN** `DATABASE_URL` apunta a una base cuyo nombre no termina en `_test`
- **THEN** la suite de integración falla antes de modificar datos y explica el motivo
