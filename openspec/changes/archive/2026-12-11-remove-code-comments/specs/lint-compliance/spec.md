## ADDED Requirements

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
