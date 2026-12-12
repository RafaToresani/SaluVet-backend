# Spec Delta

## MODIFIED Requirements

### Requirement: Mensaje de mascota duplicada
El test que verifica el rechazo de una mascota con un nombre ya usado por el mismo dueño SHALL esperar el código de error que devuelve el servicio.

#### Scenario: Mascota con nombre repetido
- **WHEN** se crea una mascota cuyo nombre ya existe para ese dueño
- **THEN** el servicio rechaza con status `400` y el código `PET_NAME_TAKEN`
- **AND** el test `should thow BadRequest if pet with name already exists` pasa

### Requirement: Mensajes consistentes entre specs
Los specs del servicio y del controller de Pets SHALL usar el mismo código para el mismo error.

#### Scenario: Mismo texto en ambos specs
- **WHEN** se comparan los specs de servicio y controller de Pets
- **THEN** ambos usan `PET_NAME_TAKEN`
