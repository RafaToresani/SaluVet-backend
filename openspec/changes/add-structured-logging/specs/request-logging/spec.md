# request-logging Specification

## Purpose

Permitir diagnosticar una falla a partir de los logs, relacionando cada request con su error, sin escribir datos sensibles.

## ADDED Requirements

### Requirement: Logs estructurados
Todo log de la aplicación, incluidos los del framework, SHALL escribirse como un objeto JSON por línea con su nivel. `LOG_LEVEL` SHALL definir el nivel mínimo, `info` si no está definida.

#### Scenario: Request exitoso
- **WHEN** un request termina bien
- **THEN** su registro es un JSON de nivel `info` con método, ruta, status y duración

### Requirement: Un registro por request con el status real
Todo request SHALL dejar exactamente un registro, con el status HTTP que recibió el cliente.

#### Scenario: Error en un POST
- **WHEN** un `POST` falla con `409`
- **THEN** su registro indica `409` y no `201`

#### Scenario: Rechazo de un guard
- **WHEN** un request es rechazado con `401` o `403`
- **THEN** queda registrado con ese status

#### Scenario: Ruta inexistente
- **WHEN** se llama una ruta que no existe
- **THEN** queda registrado con `404`

#### Scenario: Body mal formado
- **WHEN** el body no es un JSON válido
- **THEN** queda registrado con `400`

### Requirement: Identificador de request
Cada request SHALL recibir un ID único generado por la API, presente en todos sus logs y en el header `X-Request-Id` de la respuesta. La API SHALL NOT usar un ID enviado por el cliente.

#### Scenario: Correlación
- **WHEN** un request falla
- **THEN** el ID del header `X-Request-Id` es el mismo de su registro

#### Scenario: ID enviado por el cliente
- **WHEN** el pedido trae su propio `X-Request-Id`
- **THEN** la respuesta y el registro usan un ID generado por la API

### Requirement: Nivel y detalle según el resultado
Un `5xx` SHALL registrarse como `error` con el stack de la excepción. Un `4xx` SHALL registrarse como `warn` sin stack. Los demás, como `info`.

#### Scenario: Fallo inesperado
- **WHEN** ocurre un error no controlado
- **THEN** el registro es `error` e incluye el stack, y la respuesta sigue sin exponer detalles

#### Scenario: Error del cliente
- **WHEN** un request falla la validación
- **THEN** el registro es `warn` y no incluye stack

### Requirement: Datos sensibles fuera de los logs
Los logs SHALL NOT incluir bodies, headers, query strings ni los datos de una consulta a la base.

#### Scenario: Búsqueda con datos personales
- **WHEN** se busca un dueño con `?searchTerm=30111222`
- **THEN** el registro tiene la ruta sin el query string

#### Scenario: Login
- **WHEN** se llama a `login` con email y contraseña, o a una ruta protegida con su token
- **THEN** ningún log contiene la contraseña ni el token

#### Scenario: Error de Prisma
- **WHEN** falla una consulta de Prisma cuyo mensaje incluye los datos enviados
- **THEN** el registro tiene el tipo, el código y el stack, sin esos datos
