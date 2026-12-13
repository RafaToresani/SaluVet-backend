# Spec Delta

## MODIFIED Requirements

### Requirement: Cobertura de login
Los specs de Auth SHALL verificar el comportamiento de `login` en cada una de sus ramas: usuario inexistente, usuario inactivo, contraseña inválida y credenciales válidas.

#### Scenario: Usuario inexistente
- **WHEN** el email no corresponde a ningún usuario
- **THEN** `login` rechaza con status `401` y el código `INVALID_CREDENTIALS`
- **AND** no se compara ninguna contraseña ni se genera un token

#### Scenario: Usuario inactivo
- **WHEN** el usuario existe pero `isActive` es `false`
- **THEN** `login` rechaza con status `401` y el código `USER_INACTIVE`
- **AND** no se genera un token

#### Scenario: Contraseña inválida
- **WHEN** el usuario existe y está activo pero la contraseña no coincide
- **THEN** `login` rechaza con status `401` y el código `INVALID_CREDENTIALS`
- **AND** no se genera un token

#### Scenario: Credenciales válidas
- **WHEN** el usuario existe, está activo y la contraseña coincide
- **THEN** `login` devuelve un objeto con `accessToken` y `refreshToken`
