# case-insensitive-matching Specification

## Purpose

Garantizar que las búsquedas por texto y el email de inicio de sesión se comporten igual sin importar mayúsculas y minúsculas, para que el motor de base de datos no cambie lo que ve el usuario.

## Requirements

### Requirement: Búsqueda por texto sin distinguir mayúsculas
Las búsquedas por texto de dueños, mascotas y usuarios SHALL devolver los mismos resultados sin importar si el término está en mayúsculas o minúsculas.

#### Scenario: Término en minúscula
- **WHEN** existe un dueño con nombre `Rafael` y se busca con `searchTerm=rafa`
- **THEN** el dueño aparece en los resultados

#### Scenario: Término en mayúscula
- **WHEN** existe una mascota con raza `Labrador` y se busca con `searchTerm=LABRADOR`
- **THEN** la mascota aparece en los resultados

#### Scenario: Filtro de usuarios por email o nombre
- **WHEN** existe un usuario con email `vet@saluvet.com` y se filtra por `email=VET@`
- **THEN** el usuario aparece en los resultados

### Requirement: Email de usuario normalizado
El email de un usuario SHALL guardarse en minúscula, y el login y las búsquedas por email MUST tratar `Admin@x.com` y `admin@x.com` como el mismo email.

#### Scenario: Registro con mayúsculas
- **WHEN** se registra un usuario con email `Vet@SaluVet.com`
- **THEN** el usuario queda guardado con el email `vet@saluvet.com`

#### Scenario: Login con otra capitalización
- **WHEN** un usuario registrado como `vet@saluvet.com` inicia sesión con `VET@saluvet.com` y su contraseña correcta
- **THEN** el login es exitoso

#### Scenario: Email repetido con otra capitalización
- **WHEN** se registra un usuario con `Vet@SaluVet.com` y ya existe uno con `vet@saluvet.com`
- **THEN** la respuesta es el mismo error de email ya registrado que con un email idéntico

#### Scenario: Cambio de email
- **WHEN** se actualiza el email de un usuario a `Nuevo@SaluVet.com`
- **THEN** queda guardado como `nuevo@saluvet.com`

#### Scenario: Superadmin sembrado
- **WHEN** la aplicación arranca con `SUPERADMIN_EMAIL=Admin@SaluVet.com`
- **THEN** el superadmin se crea con `admin@saluvet.com` y puede iniciar sesión con cualquier capitalización
