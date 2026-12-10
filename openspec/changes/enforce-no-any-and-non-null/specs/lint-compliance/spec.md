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
