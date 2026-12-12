# appointment-booking Specification

## Purpose

Garantizar que un veterinario no tenga dos turnos vigentes en el mismo horario, sin importar cómo se crean, se mueven o se reactivan.

## Requirements

### Requirement: Sin turnos solapados por veterinario
El sistema SHALL rechazar con `400` todo turno que se solape con otro no cancelado del mismo veterinario en el mismo día, sin importar la hora que traiga `date`.

#### Scenario: Horario ocupado
- **WHEN** se reserva un horario que se solapa con un turno no cancelado del veterinario
- **THEN** la respuesta es `400` y no se crea el turno

#### Scenario: Mismo día con otra hora en la fecha
- **WHEN** la reserva trae el mismo día que un turno existente, con otra hora en `date`, y el horario se solapa
- **THEN** la respuesta es `400`

#### Scenario: Turnos contiguos
- **WHEN** un turno empieza justo cuando termina otro
- **THEN** se acepta

#### Scenario: Turno cancelado
- **WHEN** el único turno que ocupa el horario está cancelado
- **THEN** la reserva se acepta

### Requirement: Garantía ante solicitudes simultáneas
El sistema SHALL mantener la regla de no solapamiento cuando varias reservas, reprogramaciones o reactivaciones de un veterinario llegan a la vez.

#### Scenario: Reservas simultáneas
- **WHEN** llegan a la vez varias reservas del mismo horario
- **THEN** se crea un solo turno y las demás responden `400`

#### Scenario: Reprogramaciones simultáneas
- **WHEN** dos turnos se reprograman a la vez al mismo horario
- **THEN** se mueve uno solo y el otro responde `400`

### Requirement: Reprogramación sin choque consigo mismo
Al reprogramar, el sistema SHALL NOT contar el propio turno como solapamiento.

#### Scenario: Corrimiento dentro del propio horario
- **WHEN** un turno se mueve a un horario que solo se solapa con su horario actual
- **THEN** la respuesta es `200` y el turno queda en el horario nuevo

### Requirement: Reactivación de un turno cancelado
Al sacar un turno de `CANCELADO`, el sistema SHALL validar el solapamiento antes de cambiar el estado.

#### Scenario: Horario tomado
- **WHEN** se reactiva un turno cancelado cuyo horario ocupa otro turno
- **THEN** la respuesta es `400` y el turno sigue cancelado

#### Scenario: Horario libre
- **WHEN** se reactiva un turno cancelado cuyo horario está libre
- **THEN** la respuesta es `200` y el estado cambia
