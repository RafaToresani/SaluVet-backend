## REMOVED Requirements

### Requirement: Reglas de lint intactas
**Reason**: Fijaba la configuración de ESLint igual a la de `main`, como restricción del cambio `fix-lint-errors`. Impide endurecer reglas, que es justamente lo que hace este cambio.
**Migration**: La reemplaza "Reglas de lint sin relajar", que mantiene la prohibición de silenciar o relajar reglas pero permite activarlas o subir su severidad.

## ADDED Requirements

### Requirement: Reglas de lint sin relajar
Las reglas, severidades y exclusiones de lint SHALL NOT relajarse: un cambio solo puede activarlas o subir su severidad. El código SHALL cumplirlas sin silenciarlas.

#### Scenario: Configuración sin relajar
- **WHEN** se compara la configuración de ESLint contra la de `main`
- **THEN** ninguna regla pasa a `off` ni baja de severidad, y no hay exclusiones nuevas

#### Scenario: Sin silenciadores
- **WHEN** se buscan directivas `eslint-disable` en `src/` y `test/`
- **THEN** no hay ninguna agregada por el cambio

### Requirement: Prohibidos any y non-null assertions
`@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion` SHALL estar en `error` para todo el código, specs incluidas, de modo que el lint falle ante un uso nuevo.

#### Scenario: Un any nuevo falla el lint
- **WHEN** un archivo de `src/` o `test/`, spec incluida, declara un tipo `any` explícito
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta `@typescript-eslint/no-explicit-any`

#### Scenario: Una non-null assertion nueva falla el lint
- **WHEN** un archivo de `src/` o `test/` usa una non-null assertion (`valor!`)
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta `@typescript-eslint/no-non-null-assertion`

## MODIFIED Requirements

### Requirement: Comportamiento preservado
Corregir el lint SHALL NOT cambiar el comportamiento observable de la aplicación ni el resultado de los tests que ya pasaban. La única excepción SHALL ser un bug que el lint expone: el cambio lo documenta en su propuesta y lo cubre con un test.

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

#### Scenario: Bug expuesto por el lint
- **WHEN** corregir una regla de lint deja ver un bug, como una non-null assertion sobre un campo opcional
- **THEN** el arreglo figura en la propuesta del cambio como cambio de comportamiento
- **AND** un test cubre el caso que antes fallaba
