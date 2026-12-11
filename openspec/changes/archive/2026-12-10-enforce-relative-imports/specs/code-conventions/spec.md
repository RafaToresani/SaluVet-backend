## MODIFIED Requirements

### Requirement: Imports relativos
`docs/conventions.md` SHALL exigir imports relativos para todo archivo del proyecto y prohibir los aliases `src/...`, `test/...` y `generated/...`. SHALL indicar que una regla de lint en `error` lo hace cumplir y que no hay brecha.

#### Scenario: Importar desde otro módulo
- **WHEN** un archivo importa un símbolo de otro módulo o de `common`
- **THEN** usa una ruta relativa (`../../common/...`), no `src/...`

#### Scenario: Importar el cliente de Prisma
- **WHEN** un archivo importa tipos o enums del cliente generado de Prisma
- **THEN** usa una ruta relativa a `generated/prisma` (`../../../generated/prisma`), no `generated/prisma`

#### Scenario: Importar un mock desde un spec
- **WHEN** un spec de `src/` importa un mock de `test/mocks/`
- **THEN** usa una ruta relativa (`../../../../test/mocks/...`), no `test/...`

#### Scenario: Enforcement documentado
- **WHEN** se lee la sección de imports y la tabla de enforcement de `docs/conventions.md`
- **THEN** nombran `no-restricted-imports` en `error` y dicen que no hay brecha
