# Spec Delta

## ADDED Requirements

### Requirement: Excepciones HTTP genéricas prohibidas
Una regla de lint en `error` SHALL rechazar en `src/` el uso de las excepciones HTTP con nombre de `@nestjs/common` (`NotFoundException`, `BadRequestException` y las demás), de modo que un error sin código no llegue a la API.

#### Scenario: Uso nuevo
- **WHEN** un archivo de `src/` importa `NotFoundException` desde `@nestjs/common`
- **THEN** `npm run lint:check` falla e indica usar la excepción de la aplicación
