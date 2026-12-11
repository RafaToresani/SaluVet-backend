# auth-sessions Specification

## Purpose

Definir cómo se abre, se renueva y se cierra la sesión de un usuario, para que desactivar a alguien o cambiarle el rol surta efecto en pocos minutos y el token no quede expuesto en los logs.

## Requirements

### Requirement: Access token de corta duración
El access token SHALL ser un JWT firmado que vence a los 15 minutos por defecto, configurable con `JWT_EXPIRES_IN`. Su payload SHALL llevar `sub`, `email` y `role`, y no SHALL incluir la contraseña.

#### Scenario: Vencimiento por defecto
- **WHEN** `JWT_EXPIRES_IN` no está definida y un usuario inicia sesión
- **THEN** el access token vence a los 15 minutos

#### Scenario: Token vencido
- **WHEN** se llama a una ruta protegida con un access token vencido
- **THEN** la respuesta es `401`

### Requirement: Login devuelve el par de tokens
`POST /auth/login` con credenciales válidas SHALL devolver `accessToken` y `refreshToken`. El refresh token SHALL ser un valor aleatorio de 256 bits, no un JWT, y SHALL vencer a los 7 días por defecto, configurable con `JWT_REFRESH_EXPIRES_IN_DAYS`.

#### Scenario: Credenciales válidas
- **WHEN** un usuario activo inicia sesión con su email y contraseña
- **THEN** la respuesta incluye `accessToken` y `refreshToken`

#### Scenario: Credenciales inválidas
- **WHEN** la contraseña no coincide o el usuario está inactivo
- **THEN** la respuesta es `401` y no incluye ningún token

### Requirement: Refresh token guardado como hash
El sistema SHALL guardar de cada refresh token solo su hash SHA-256, junto con el usuario, la familia de sesión, el vencimiento y las marcas de uso y revocación. El valor en claro SHALL NOT persistirse.

#### Scenario: Persistencia
- **WHEN** se emite un refresh token
- **THEN** la base contiene su hash y no el valor devuelto al cliente

### Requirement: Renovación con rotación
`POST /auth/refresh` con un refresh token vigente SHALL devolver un par nuevo de `accessToken` y `refreshToken`, marcar el token presentado como usado y conservar su familia. Un refresh token SHALL poder usarse una sola vez.

#### Scenario: Refresh vigente
- **WHEN** se presenta un refresh token no usado, no revocado y no vencido de un usuario activo
- **THEN** la respuesta incluye un `accessToken` y un `refreshToken` nuevos
- **AND** el token presentado queda marcado como usado

#### Scenario: Refresh vencido o desconocido
- **WHEN** el refresh token venció, está revocado o no existe
- **THEN** la respuesta es `401` y no se emite ningún token

#### Scenario: Dos renovaciones simultáneas
- **WHEN** llegan dos pedidos a la vez con el mismo refresh token
- **THEN** solo uno recibe un par nuevo y el otro recibe `401`

### Requirement: Reuso detectado revoca la sesión
Si se presenta un refresh token que ya fue usado, el sistema SHALL revocar todos los refresh tokens de su familia y responder `401`.

#### Scenario: Reuso de un token ya rotado
- **WHEN** se presenta un refresh token que ya se usó para renovar
- **THEN** la respuesta es `401`
- **AND** el token vigente de esa familia queda revocado y también falla al renovar

### Requirement: Estado y rol vigentes al renovar
Al renovar, el sistema SHALL volver a leer al usuario. Si no existe o está inactivo, SHALL responder `401` sin emitir tokens. El access token nuevo SHALL llevar el rol actual del usuario en la base.

#### Scenario: Usuario desactivado
- **WHEN** se presenta un refresh token vigente de un usuario que ahora está inactivo
- **THEN** la respuesta es `401` y no se emite ningún token

#### Scenario: Rol cambiado
- **WHEN** a un usuario se le cambia el rol y luego renueva su sesión
- **THEN** el access token nuevo lleva el rol nuevo

### Requirement: Logout
`POST /auth/logout` con un refresh token SHALL revocarlo, de modo que no sirva para renovar. El endpoint SHALL responder igual si el token es desconocido o ya está revocado. No SHALL exigir un access token vigente.

#### Scenario: Logout con un refresh vigente
- **WHEN** se envía un refresh token vigente a `POST /auth/logout`
- **THEN** la respuesta es exitosa
- **AND** ese refresh token ya no permite renovar

#### Scenario: Logout con un token desconocido
- **WHEN** se envía un refresh token que no existe o ya está revocado
- **THEN** la respuesta es exitosa y no revela si el token existía

### Requirement: Desactivar un usuario revoca sus sesiones
Al pasar un usuario a inactivo, el sistema SHALL revocar todos sus refresh tokens. Reactivarlo SHALL NOT restaurarlos.

#### Scenario: Desactivación
- **WHEN** un administrador desactiva a un usuario con sesiones abiertas
- **THEN** todos sus refresh tokens quedan revocados

#### Scenario: Reactivación
- **WHEN** el usuario se reactiva
- **THEN** sus refresh tokens anteriores siguen revocados y debe iniciar sesión de nuevo

### Requirement: El token no se registra en los logs
La estrategia de validación del JWT SHALL NOT escribir en ningún log el payload ni el token.

#### Scenario: Request autenticado
- **WHEN** se llama a una ruta protegida con un access token válido
- **THEN** no se escribe el payload del token en la consola ni en el log

### Requirement: Limitación documentada
`docs/architecture.md` SHALL registrar la decisión de sesiones con access token corto y refresh token rotativo, y SHALL decir que un access token vigente conserva el acceso y el rol anteriores hasta que vence.

#### Scenario: Decisión registrada
- **WHEN** se lee la sección de decisiones de `docs/architecture.md`
- **THEN** hay una entrada con contexto, decisión y consecuencias que menciona la ventana de 15 minutos
