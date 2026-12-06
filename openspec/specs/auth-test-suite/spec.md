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
