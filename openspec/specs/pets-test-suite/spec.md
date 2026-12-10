# pets-test-suite Specification

## Purpose

Definir qué deben verificar los tests unitarios del servicio de Pets: los mensajes de error reales que devuelve el servicio y el comportamiento de la búsqueda paginada, sin tests que pasen sin verificar nada. Así el sensor de tests no queda en rojo sin motivo ni en verde sin cobertura.

## Requirements

### Requirement: Mensaje de mascota duplicada
El test que verifica el rechazo de una mascota con un nombre ya usado por el mismo dueño SHALL esperar el mensaje que devuelve el servicio: "El dueño ya tiene una mascota con ese nombre".

#### Scenario: Mascota con nombre repetido
- **WHEN** se crea una mascota cuyo nombre ya existe para ese dueño
- **THEN** el servicio rechaza con `BadRequestException` y el mensaje "El dueño ya tiene una mascota con ese nombre"
- **AND** el test `should thow BadRequest if pet with name already exists` pasa

### Requirement: Mensajes consistentes entre specs
Los specs del servicio y del controller de Pets SHALL usar el mismo texto para el mismo error.

#### Scenario: Mismo texto en ambos specs
- **WHEN** se comparan los specs de servicio y controller de Pets
- **THEN** ambos usan "El dueño ya tiene una mascota con ese nombre"

### Requirement: Sin cambios en producción
Corregir este spec SHALL NOT modificar el código de producción ni el mensaje que devuelve el servicio.

#### Scenario: Solo el spec
- **WHEN** se revisa el diff del cambio
- **THEN** solo contiene `pets.service.spec.ts` y los artefactos de OpenSpec

### Requirement: Búsqueda paginada con filtro
Los tests de la búsqueda de mascotas SHALL verificar que, con un término de búsqueda y paginación a la vez, el filtro se aplica tanto a la consulta de resultados como al conteo, y que la metadata de la página refleja lo pedido.

#### Scenario: Filtro combinado con paginación
- **WHEN** se buscan mascotas con un término, página, tamaño y orden
- **THEN** el test verifica que la consulta de resultados y el conteo usan el mismo filtro
- **AND** verifica que la metadata tiene el total, la página, el tamaño y el orden pedidos

### Requirement: Término de búsqueda vacío
Los tests de la búsqueda de mascotas SHALL verificar que un término compuesto solo por espacios se trata como una búsqueda sin filtro.

#### Scenario: Término con solo espacios
- **WHEN** se buscan mascotas con un término que solo tiene espacios
- **THEN** el test verifica que la consulta de resultados y el conteo se hacen sin filtro

### Requirement: Sin tests vacíos en Pets
Ningún test del servicio de Pets SHALL pasar sin ejecutar el código que prueba ni verificar un resultado.

#### Scenario: Todo test verifica algo
- **WHEN** se revisa `pets.service.spec.ts`
- **THEN** cada test llama al servicio y tiene al menos una verificación
- **AND** no quedan comentarios `TODO` de tests pendientes
