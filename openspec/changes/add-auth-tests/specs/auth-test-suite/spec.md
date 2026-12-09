## ADDED Requirements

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
- **THEN** `login` devuelve un objeto con `accessToken`
- **AND** el token es el generado para ese usuario

### Requirement: Cobertura de generateToken
Los specs de Auth SHALL verificar que `generateToken` firma un payload con la identidad del usuario y sin datos sensibles.

#### Scenario: Payload del token
- **WHEN** se genera un token para un usuario
- **THEN** se firma un payload con `sub` (id), `email` y `role` del usuario
- **AND** el payload no contiene la contraseña

#### Scenario: Valor devuelto
- **WHEN** el firmador devuelve un token
- **THEN** `generateToken` devuelve ese mismo valor

### Requirement: Cobertura del controller de login
Los specs de Auth SHALL verificar que el endpoint de login delega en el servicio de autenticación.

#### Scenario: Delegación
- **WHEN** se invoca el login del controller con un `LoginDto`
- **THEN** se llama al servicio con ese mismo DTO
- **AND** se devuelve su resultado sin modificarlo

#### Scenario: Propagación de errores
- **WHEN** el servicio rechaza con un error
- **THEN** el controller propaga ese mismo error
