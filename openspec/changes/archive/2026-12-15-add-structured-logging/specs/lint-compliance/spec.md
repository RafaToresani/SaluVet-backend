## ADDED Requirements

### Requirement: Sin `console` en el código de la aplicación
El lint SHALL rechazar el uso de `console` en `src/`.

#### Scenario: Log suelto
- **WHEN** un archivo de `src/` llama a `console.log`
- **THEN** `npm run lint:check` falla
