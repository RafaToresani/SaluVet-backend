# integration-test-setup Specification

## Purpose

Permitir ejecutar tests de integración contra una base PostgreSQL real y aislada, con la aplicación configurada igual que en ejecución, para que los cambios que dependen de la base o del stack HTTP puedan probarse.

## Requirements

### Requirement: Base de datos de test aislada
Los tests de integración SHALL ejecutarse contra una base PostgreSQL propia, distinta de la de desarrollo, que se pueda crear y destruir con un comando. Los tests MUST negarse a correr contra una base cuyo nombre no indique que es de test.

#### Scenario: Levantar la base de test
- **WHEN** se ejecuta el comando documentado para levantar la base de test
- **THEN** hay un PostgreSQL escuchando en el puerto de test, listo para aceptar conexiones, sin tocar la base de desarrollo

#### Scenario: Base que no es de test
- **WHEN** `DATABASE_URL` apunta a una base cuyo nombre no termina en `_test`
- **THEN** la suite de integración falla antes de modificar datos y explica el motivo

### Requirement: Esquema migrado antes de los tests
La suite de integración SHALL dejar la base de test con el esquema actual, aplicando las migraciones del repositorio antes de ejecutar el primer test.

#### Scenario: Base vacía
- **WHEN** se ejecuta `npm run test:integration` contra una base de test vacía
- **THEN** las migraciones se aplican y los tests corren sobre el esquema completo

#### Scenario: Base ya migrada
- **WHEN** se ejecuta `npm run test:integration` contra una base que ya tiene las migraciones aplicadas
- **THEN** no se reaplican y los tests corren igual

### Requirement: Aplicación igual a la real
La aplicación usada en los tests de integración SHALL tener la misma configuración HTTP que la aplicación en ejecución: prefijo global de la API, validación de entrada, filtro de excepciones e interceptores de respuesta.

#### Scenario: Ruta con prefijo
- **WHEN** un test hace una petición a `/api/v1/auth/login`
- **THEN** la ruta responde como en la aplicación real

#### Scenario: Entrada inválida
- **WHEN** un test envía un cuerpo con propiedades no permitidas a un endpoint con validación
- **THEN** la respuesta es un error de validación, igual que en la aplicación real

#### Scenario: Comportamiento de la aplicación real sin cambios
- **WHEN** se inicia la aplicación con `npm run start`
- **THEN** responde con el mismo prefijo, validación y formato de respuesta que antes de este cambio

### Requirement: Aislamiento entre tests
La suite de integración SHALL ofrecer una forma de restablecer la base a un estado conocido entre tests, que elimine los datos creados por el test anterior y conserve los datos que la aplicación siembra al arrancar.

#### Scenario: Datos de un test anterior
- **WHEN** un test crea registros y luego se restablece la base
- **THEN** esos registros ya no existen en el test siguiente

#### Scenario: Datos sembrados
- **WHEN** se restablece la base
- **THEN** el superadmin y los servicios clínicos sembrados por la aplicación existen

### Requirement: Smoke test de la aplicación completa
La suite SHALL incluir un test que ejercite la aplicación completa contra la base real a través de HTTP.

#### Scenario: Login del superadmin
- **WHEN** se hace `POST /api/v1/auth/login` con las credenciales del superadmin sembrado
- **THEN** la respuesta es exitosa y contiene un `accessToken`

#### Scenario: Credenciales inválidas
- **WHEN** se hace `POST /api/v1/auth/login` con una contraseña incorrecta
- **THEN** la respuesta es un error de autenticación y no contiene `accessToken`

### Requirement: Separación de los tests unitarios
Los tests de integración SHALL ejecutarse con su propio comando y no SHALL ser recogidos por `npm test`, que sigue sin requerir base de datos.

#### Scenario: Tests unitarios sin base
- **WHEN** se ejecuta `npm test` sin ninguna base de datos disponible
- **THEN** no se ejecuta ningún test de integración y la suite unitaria no depende de la base de test

#### Scenario: Scaffold retirado
- **WHEN** se revisa el repositorio
- **THEN** no existe el test e2e del scaffold (`Hello World`) ni el script `test:e2e`
