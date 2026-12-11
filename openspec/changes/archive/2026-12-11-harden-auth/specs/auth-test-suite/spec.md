## MODIFIED Requirements

### Requirement: Cobertura de login
Los specs de Auth SHALL verificar el comportamiento de `login` en cada una de sus ramas: usuario inexistente, usuario inactivo, contraseña inválida y credenciales válidas.

#### Scenario: Usuario inexistente
- **WHEN** el email no corresponde a ningún usuario
- **THEN** `login` rechaza con `UnauthorizedException` y el mensaje `Credenciales incorrectas`
- **AND** no se compara ninguna contraseña ni se genera un token

#### Scenario: Usuario inactivo
- **WHEN** el usuario existe pero `isActive` es `false`
- **THEN** `login` rechaza con `UnauthorizedException` y el mensaje `Usuario no activo`
- **AND** no se genera un token

#### Scenario: Contraseña inválida
- **WHEN** el usuario existe y está activo pero la contraseña no coincide
- **THEN** `login` rechaza con `UnauthorizedException` y el mensaje `Credenciales incorrectas`
- **AND** no se genera un token

#### Scenario: Credenciales válidas
- **WHEN** el usuario existe, está activo y la contraseña coincide
- **THEN** `login` devuelve un objeto con `accessToken` y `refreshToken`
- **AND** el access token es el generado para ese usuario y el refresh token es el emitido para esa sesión
