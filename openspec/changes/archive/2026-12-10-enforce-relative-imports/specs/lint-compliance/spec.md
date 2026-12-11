## ADDED Requirements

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
