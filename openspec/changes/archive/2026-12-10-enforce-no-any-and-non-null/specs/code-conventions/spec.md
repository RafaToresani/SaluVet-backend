## MODIFIED Requirements

### Requirement: Reglas prohibidas
`docs/conventions.md` SHALL prohibir `any`, magic strings, non-null assertions (`!`) y comentarios. Para cada una SHALL indicar el enforcement actual del lint y la brecha del código existente.

#### Scenario: Regla sin enforcement
- **WHEN** el documento prohíbe magic strings o comentarios
- **THEN** aclara que ninguna regla de lint los hace cumplir

#### Scenario: Regla con enforcement
- **WHEN** el documento prohíbe `any` o `!`
- **THEN** aclara que `@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion` están en `error` y que no hay brecha

#### Scenario: Brecha explícita
- **WHEN** el documento prohíbe una regla que el código aún incumple
- **THEN** cita ejemplos con archivo y línea (p. ej. mensajes repetidos en `users.service.ts`) y dice que la limpieza es gradual y fuera de este cambio

#### Scenario: Reglas en warn
- **WHEN** el documento menciona `no-floating-promises` y `no-unsafe-argument`
- **THEN** indica que están en `warn`

## REMOVED Requirements

### Requirement: Sin cambios fuera de la documentación
**Reason**: Era una restricción de alcance del cambio `define-code-conventions`, no un comportamiento durable de la capability. Este cambio modifica `src/` y `eslint.config.mjs` para hacer cumplir las reglas documentadas.
**Migration**: Ninguna. El alcance de cada cambio se define en su propia propuesta.
