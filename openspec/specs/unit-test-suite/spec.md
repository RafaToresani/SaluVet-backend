# unit-test-suite Specification

## Purpose

Asegurar que la suite de tests unitarios compila y está alineada con el modelo de datos vigente, para que el paso de tests del CI sea un sensor confiable.

## Requirements

### Requirement: La suite compila
Todos los archivos de test unitario SHALL compilar sin errores de TypeScript, de modo que ninguna suite falle por "Test suite failed to run".

#### Scenario: Compilación limpia
- **WHEN** se ejecuta `npx tsc --noEmit -p tsconfig.json`
- **THEN** no reporta errores en `schedule-config.service.spec.ts` ni en `appointments.service.spec.ts`

#### Scenario: Las suites se ejecutan
- **WHEN** se ejecuta `npm test`
- **THEN** las suites de Schedule y Appointments arrancan y reportan sus tests, aprobados o no

### Requirement: Tests alineados al modelo vigente
Los tests SHALL usar los valores reales de los enums del modelo (`EWeekDay`, `EUserRole`) y tipos compatibles con el código que prueban.

#### Scenario: Días de la semana
- **WHEN** un test necesita un día de la semana
- **THEN** usa un valor de `EWeekDay` (`LUNES` a `DOMINGO`)

#### Scenario: Día de la semana desde una fecha
- **WHEN** un test necesita el día de la semana de una fecha
- **THEN** lo obtiene con el mismo mapeo que usa el servicio, y no compara un `EWeekDay` con el número de `Date#getDay()`

#### Scenario: Rol que no es veterinario
- **WHEN** un test necesita un usuario sin rol de veterinario
- **THEN** usa un valor existente de `EUserRole` distinto de `VETERINARIO`

#### Scenario: Entrada inválida intencional
- **WHEN** un test envía un día inexistente a propósito
- **THEN** lo tipa explícitamente como inválido, sin perder la intención del test

### Requirement: Independencia del reloj
Los tests unitarios SHALL dar el mismo resultado sin importar la fecha en que se ejecuten. Los tests que dependen de la fecha actual SHALL fijar el reloj.

#### Scenario: Fechas fijas del test
- **WHEN** un test usa fechas fijas para probar reglas que dependen de "hoy" (por ejemplo, que una cita no sea en el pasado)
- **THEN** el reloj del test está fijado en una fecha anterior a esas fechas

#### Scenario: Ejecución en cualquier fecha
- **WHEN** la suite se ejecuta hoy o dentro de un año
- **THEN** los tests de Appointments dan el mismo resultado

#### Scenario: Reloj restaurado
- **WHEN** termina la suite que fijó el reloj
- **THEN** el reloj real se restaura para el resto de los tests

### Requirement: Sin cambios en producción
Corregir estos tests SHALL NOT modificar código de producción ni debilitar lo que los tests verifican.

#### Scenario: Solo specs
- **WHEN** se revisa el diff del cambio
- **THEN** solo contiene archivos `*.spec.ts`

#### Scenario: Expectativas intactas
- **WHEN** se compara cada test corregido con su versión anterior
- **THEN** sus expectativas verifican lo mismo que antes, adaptadas a los nombres y tipos vigentes
