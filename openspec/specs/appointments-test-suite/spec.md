# appointments-test-suite Specification

## Purpose

Definir qué deben verificar los tests unitarios del servicio de Appointments, para que el CI detecte cambios que rompan la gestión de turnos.

## Requirements

### Requirement: Reprogramación solo de fecha
Los tests de reprogramación SHALL verificar que, si solo se envía una fecha nueva, el turno conserva su hora de inicio original.

#### Scenario: Solo fecha nueva
- **WHEN** se reprograma un turno enviando solo la fecha nueva
- **THEN** el test verifica que el turno se actualiza con la fecha nueva y la hora de inicio original

### Requirement: Reprogramación solo de hora
Los tests de reprogramación SHALL verificar que, si solo se envía una hora de inicio nueva, el turno conserva su fecha original.

#### Scenario: Solo hora nueva
- **WHEN** se reprograma un turno enviando solo la hora de inicio nueva
- **THEN** el test verifica que el turno se actualiza con la fecha original y la hora de inicio nueva

### Requirement: Sin tests vacíos en Appointments
Ningún test del servicio de Appointments SHALL pasar sin ejecutar el código que prueba ni verificar un resultado, y no SHALL haber dos tests para el mismo caso.

#### Scenario: Todo test verifica algo
- **WHEN** se revisa `appointments.service.spec.ts`
- **THEN** cada test llama al servicio y tiene al menos una verificación
- **AND** no quedan comentarios `TODO` de tests pendientes

#### Scenario: Un solo caso exitoso de reprogramación
- **WHEN** se buscan los tests del caso exitoso de reprogramación con fecha y hora nuevas
- **THEN** hay uno solo
