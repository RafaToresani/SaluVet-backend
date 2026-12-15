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

### Requirement: Prohibidos los comentarios
Una regla de lint en `error` SHALL rechazar todo comentario en `src/` y `test/`, specs incluidas, de modo que el lint falle ante uno nuevo. Solo SHALL quedar exceptuadas las directivas que leen las herramientas: `eslint-disable*`, `eslint-enable`, `@ts-expect-error` y `/// <reference>`. El código existente SHALL cumplir la regla sin comentarios ni silenciadores.

#### Scenario: Un comentario de línea nuevo falla el lint
- **WHEN** un archivo de `src/` o `test/`, spec incluida, tiene un comentario `// ...` en su propia línea o al final de una línea de código
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de comentarios en esa línea

#### Scenario: Un comentario de bloque o JSDoc nuevo falla el lint
- **WHEN** un archivo de `src/` o `test/` tiene un comentario `/* ... */` o `/** ... */`, incluido código comentado
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de comentarios

#### Scenario: Directiva de herramienta permitida
- **WHEN** un archivo tiene una directiva `eslint-disable-next-line`, `@ts-expect-error` o `/// <reference>`
- **THEN** la regla de comentarios no la reporta

#### Scenario: Código existente sin comentarios
- **WHEN** se ejecuta `npm run lint:check` sobre el repositorio después del cambio
- **THEN** termina con código cero
- **AND** no hay directivas `eslint-disable` agregadas para silenciar la regla

### Requirement: Prohibidos los imports con alias
Una regla de lint en `error` SHALL rechazar en `src/` y `test/`, specs incluidas, todo import o re-export cuya ruta empiece con `src/`, `test/` o `generated/`, de modo que el lint falle ante uno nuevo. La configuración de TypeScript SHALL NOT declarar `baseUrl` ni `paths`, para que un alias tampoco compile. El código existente SHALL cumplir la regla sin silenciadores.

#### Scenario: Un import con alias nuevo falla el lint
- **WHEN** un archivo de `src/` o `test/`, spec incluida, tiene `import ... from 'src/...'`, `'test/...'` o `'generated/...'`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta `no-restricted-imports` en esa línea

#### Scenario: Un re-export con alias nuevo falla el lint
- **WHEN** un archivo tiene `export ... from 'src/...'`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta `no-restricted-imports`

#### Scenario: Imports relativos y de paquetes permitidos
- **WHEN** un archivo importa con una ruta relativa (`./x`, `../x`) o un paquete de `node_modules` (`@nestjs/common`)
- **THEN** la regla no lo reporta

#### Scenario: Código existente sin aliases
- **WHEN** se ejecuta `npm run lint:check` sobre el repositorio después del cambio
- **THEN** termina con código cero
- **AND** no hay directivas `eslint-disable` agregadas para silenciar la regla
- **AND** `tsconfig.json` no declara `baseUrl` ni `paths`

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

### Requirement: Nombres y ubicación de archivos
Reglas de lint en `error` SHALL rechazar en `src/` y `test/` todo archivo `.ts` o carpeta cuyo nombre no esté en kebab-case, sin contar los sufijos de rol (`.dto`, `.spec`, etc.). También SHALL rechazar todo `*.dto.ts` fuera de una carpeta `dtos/` y todo `*.mapper.ts` fuera de una carpeta `mappers/`. El código existente SHALL cumplirlas sin silenciadores.

#### Scenario: Archivo en camelCase falla el lint
- **WHEN** un archivo de `src/` o `test/` se llama, por ejemplo, `petForCreationDto.dto.ts`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de nombres de archivo

#### Scenario: Carpeta fuera de kebab-case falla el lint
- **WHEN** una carpeta de `src/` o `test/` se llama, por ejemplo, `clinicalServices`
- **THEN** `npm run lint:check` termina con código distinto de cero y reporta la regla de nombres de carpeta

#### Scenario: DTO fuera de dtos/ falla el lint
- **WHEN** un `*.dto.ts` está en `dto/` o en otra carpeta que no es `dtos/`
- **THEN** `npm run lint:check` termina con código distinto de cero

#### Scenario: Mapper fuera de mappers/ falla el lint
- **WHEN** un `*.mapper.ts` está en `src/common/` o en otra carpeta que no es `mappers/`
- **THEN** `npm run lint:check` termina con código distinto de cero

#### Scenario: Nombres válidos permitidos
- **WHEN** un archivo se llama `create-pet.dto.ts`, `pets.controller.spec.ts` o `auth-login.int-spec.ts`
- **THEN** las reglas no lo reportan

#### Scenario: Código existente cumple
- **WHEN** se ejecuta `npm run lint:check` sobre el repositorio después del cambio
- **THEN** termina con código cero
- **AND** no hay directivas `eslint-disable` agregadas para silenciar las reglas

### Requirement: Excepciones HTTP genéricas prohibidas
Una regla de lint en `error` SHALL rechazar en `src/` el uso de las excepciones HTTP con nombre de `@nestjs/common` (`NotFoundException`, `BadRequestException` y las demás), de modo que un error sin código no llegue a la API.

#### Scenario: Uso nuevo
- **WHEN** un archivo de `src/` importa `NotFoundException` desde `@nestjs/common`
- **THEN** `npm run lint:check` falla e indica usar la excepción de la aplicación

### Requirement: Sin `console` en el código de la aplicación
El lint SHALL rechazar el uso de `console` en `src/`.

#### Scenario: Log suelto
- **WHEN** un archivo de `src/` llama a `console.log`
- **THEN** `npm run lint:check` falla
