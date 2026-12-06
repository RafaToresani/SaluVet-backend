# pets-test-suite Specification

## Purpose

Asegurar que los tests del servicio de Pets verifican los mensajes de error reales que devuelve el servicio, para que un cambio de texto no deje el sensor de tests en rojo sin motivo.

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
