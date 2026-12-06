# lint-compliance Specification

## Purpose

Garantizar que el código y los tests del proyecto cumplen las reglas de lint configuradas, para que el lint de solo lectura pueda usarse como sensor confiable en el CI.

## Requirements

### Requirement: Lint sin errores ni warnings
El código fuente y los tests SHALL cumplir las reglas de lint configuradas en el proyecto, de modo que `npm run lint:check` termine con código cero y sin errores ni warnings.

#### Scenario: Lint limpio
- **WHEN** se ejecuta `npm run lint:check` sobre el repositorio
- **THEN** el comando termina con código cero
- **AND** no reporta errores ni warnings

#### Scenario: El CI pasa el paso de lint
- **WHEN** el pipeline de CI llega al paso de lint
- **THEN** el paso termina en verde y el pipeline continúa con el build y los tests

### Requirement: Reglas de lint intactas
Las reglas, severidades y exclusiones de lint SHALL mantenerse como estaban. El código SHALL cumplirlas sin silenciarlas.

#### Scenario: Configuración sin cambios
- **WHEN** se compara la configuración de ESLint contra la de `main`
- **THEN** no hay diferencias

#### Scenario: Sin silenciadores
- **WHEN** se buscan directivas `eslint-disable` en `src/` y `test/`
- **THEN** no hay ninguna agregada por este cambio

### Requirement: Comportamiento preservado
Corregir el lint SHALL NOT cambiar el comportamiento observable de la aplicación ni el resultado de los tests que ya pasaban.

#### Scenario: Build intacto
- **WHEN** se ejecuta `npm run build` después de los cambios
- **THEN** el build termina con éxito

#### Scenario: Tests sin regresiones
- **WHEN** se ejecuta `npm test` después de los cambios
- **THEN** todos los tests que pasaban antes siguen pasando (línea base: 203 tests en 12 suites)
- **AND** las suites que fallaban por otros tickets (#32, #33, #34) no empeoran

#### Scenario: Formato separado de la lógica
- **WHEN** se revisa el historial del cambio
- **THEN** el formateo automático está en un commit aparte de las correcciones de tipos y de código sin uso
