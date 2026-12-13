# api-errors Specification

## Purpose

Dar a todo consumidor de la API errores que pueda identificar por un código estable, sin depender del texto, para traducirlos o reaccionar a cada caso.

## Requirements

### Requirement: Código estable en toda respuesta de error
Toda respuesta de error SHALL incluir un `code` en `UPPER_SNAKE_CASE` además de los campos actuales del error. El mismo error MUST responder siempre el mismo `code`, sin importar qué endpoint lo produzca.

#### Scenario: Recurso inexistente
- **WHEN** se pide un usuario que no existe
- **THEN** la respuesta es `404` con `code: "USER_NOT_FOUND"` y `success: false`

#### Scenario: Mismo error desde dos endpoints
- **WHEN** dos endpoints distintos rechazan porque el usuario no es veterinario
- **THEN** ambos responden el mismo `code`

### Requirement: Mensajes en inglés
El `message` de toda respuesta de la API SHALL estar en inglés. La API SHALL NOT elegir el idioma según el pedido.

#### Scenario: Header de idioma
- **WHEN** un pedido con `Accept-Language: es` produce un error
- **THEN** el `message` está en inglés

#### Scenario: Respuesta exitosa
- **WHEN** un pedido termina bien
- **THEN** el `message` de la respuesta está en inglés

### Requirement: Valores variables en `params`
Cuando un mensaje de error incluye un valor que depende del caso, la respuesta SHALL entregarlo también en `params`.

#### Scenario: Error con un día
- **WHEN** se rechaza un horario inválido de un día de la agenda
- **THEN** la respuesta incluye ese día en `params.weekday`

### Requirement: Detalle de validación
Una entrada inválida SHALL responder `400` con `code: "VALIDATION_ERROR"` y una lista `errors` con un elemento por cada falla, cada uno con `field`, `code` y `message`. Las fallas de límite SHALL incluir el límite en `params`.

#### Scenario: Varias fallas
- **WHEN** un pedido tiene dos campos inválidos
- **THEN** `errors` tiene un elemento por cada uno, con su `field`

#### Scenario: Campo faltante
- **WHEN** falta un campo obligatorio que tiene varias reglas
- **THEN** `errors` tiene un solo elemento para ese campo, con `code: "REQUIRED"`

#### Scenario: Límite superado
- **WHEN** un texto supera su largo máximo
- **THEN** su elemento tiene `code: "MAX_LENGTH"` y el máximo en `params.max`

#### Scenario: Campo anidado
- **WHEN** falla un campo dentro de una lista de objetos
- **THEN** `field` indica la ruta completa, con el índice

#### Scenario: Campo no permitido
- **WHEN** el pedido trae un campo que la API no acepta
- **THEN** su elemento tiene `code: "UNKNOWN_FIELD"`

### Requirement: Errores ajenos a la aplicación
Los errores que no origina una regla de negocio SHALL llevar un `code` genérico según su status. Un fallo inesperado SHALL responder `500` sin exponer detalles internos.

#### Scenario: Sin token
- **WHEN** se llama un endpoint protegido sin token válido
- **THEN** la respuesta es `401` con `code: "UNAUTHORIZED"`

#### Scenario: Ruta inexistente
- **WHEN** se llama una ruta que no existe
- **THEN** la respuesta es `404` con `code: "NOT_FOUND"`

#### Scenario: Fallo inesperado
- **WHEN** ocurre un error no controlado
- **THEN** la respuesta es `500` con `code: "INTERNAL_ERROR"` y `message: "Internal server error"`

### Requirement: Status sin cambios
Adoptar los códigos SHALL NOT cambiar el status HTTP que responde cada caso de error.

#### Scenario: Status conservado
- **WHEN** un veterinario no autorizado intenta actualizar un historial médico
- **THEN** la respuesta sigue siendo `401`
