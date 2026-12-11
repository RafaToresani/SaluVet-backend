# auth-test-suite Specification

## Purpose

Asegurar que los tests unitarios de Auth se ejecutan de forma aislada, con sus dependencias reemplazadas por mocks, para que el CI pueda correrlos sin base de datos ni servicios reales.

## Requirements

### Requirement: Los specs de Auth levantan
Los módulos de test de `AuthService` y `AuthController` SHALL proveer todas las dependencias que Nest necesita para instanciarlos, de modo que `should be defined` pase.

#### Scenario: AuthService se instancia
- **WHEN** se ejecuta `auth.service.spec.ts`
- **THEN** `AuthService` se resuelve sin errores de dependencias
- **AND** `should be defined` pasa

#### Scenario: AuthController se instancia
- **WHEN** se ejecuta `auth.controller.spec.ts`
- **THEN** `AuthController` se resuelve sin errores de dependencias
- **AND** `should be defined` pasa

### Requirement: Dependencias aisladas
Los specs de Auth SHALL reemplazar `UsersService`, `JwtService` y `AuthService` por mocks, y no SHALL usar implementaciones reales ni acceder a una base de datos.

#### Scenario: Sin infraestructura real
- **WHEN** se ejecutan los specs de Auth sin variables de entorno ni base de datos
- **THEN** pasan igual

#### Scenario: Mocks reutilizables
- **WHEN** otro spec necesita un mock de `AuthService` o de `JwtService`
- **THEN** lo importa desde `test/mocks/auth/`

### Requirement: Sin cambios en producción
Corregir estos specs SHALL NOT modificar código de producción.

#### Scenario: Solo tests y mocks
- **WHEN** se revisa el diff del cambio
- **THEN** solo contiene archivos `*.spec.ts` y mocks bajo `test/mocks/`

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
