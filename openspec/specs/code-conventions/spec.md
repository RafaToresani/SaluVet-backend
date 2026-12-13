# code-conventions Specification

## Purpose

Reglas de código del proyecto escritas en un solo documento, para que cada sesión de un agente o contribuyente las interprete igual y sepa cuáles hace cumplir el lint y dónde el código aún no las cumple.

## Requirements

### Requirement: Documento de convenciones
El repo SHALL tener `docs/conventions.md`, en español con términos técnicos en inglés. `AGENTS.md` SHALL enlazarlo con Markdown común y una frase de "leer cuando...", sin repetir las reglas, y SHALL seguir con 100 líneas o menos.

#### Scenario: Un agente busca las reglas de código
- **WHEN** se lee el índice de referencias de `AGENTS.md`
- **THEN** hay un enlace a `docs/conventions.md` con cuándo leerlo, y ninguna regla de código repetida

#### Scenario: Límite de la guía
- **WHEN** se cuenta `wc -l AGENTS.md` tras agregar el enlace
- **THEN** no supera 100

### Requirement: Reglas prohibidas
`docs/conventions.md` SHALL prohibir `any`, magic strings, non-null assertions (`!`) y comentarios. Para cada una SHALL indicar el enforcement actual del lint y la brecha del código existente.

#### Scenario: Regla sin enforcement
- **WHEN** el documento prohíbe magic strings
- **THEN** aclara que ninguna regla de lint los hace cumplir

#### Scenario: Regla con enforcement
- **WHEN** el documento prohíbe `any` o `!`
- **THEN** aclara que `@typescript-eslint/no-explicit-any` y `@typescript-eslint/no-non-null-assertion` están en `error` y que no hay brecha

#### Scenario: Comentarios con enforcement
- **WHEN** el documento prohíbe los comentarios
- **THEN** aclara que una regla local de lint en `error` los rechaza en `src/` y `test/`, nombra las directivas de herramientas exceptuadas y dice que no hay brecha

#### Scenario: Brecha explícita
- **WHEN** el documento prohíbe una regla que el código aún incumple
- **THEN** cita ejemplos con archivo y línea (p. ej. mensajes repetidos en `users.service.ts`) y dice que la limpieza es gradual y fuera de este cambio

#### Scenario: Reglas en warn
- **WHEN** el documento menciona `no-floating-promises` y `no-unsafe-argument`
- **THEN** indica que están en `warn`

### Requirement: Magic strings y mensajes
Los valores de dominio SHALL usar los enums de `generated/prisma`. El documento SHALL exigir que todo error se declare con su código, status y mensaje en inglés en el módulo dueño, y prohibir los mensajes de excepción inline, nombrando la regla de lint que lo hace cumplir.

#### Scenario: Valor de dominio
- **WHEN** el código necesita un rol, estado, género, especie o día
- **THEN** usa el enum (p. ej. `EUserRole.SUPERADMIN` en `src/app.module.ts`), no un literal

#### Scenario: Mensaje de excepción
- **WHEN** se lee la regla sobre errores
- **THEN** indica dónde declararlos y cómo lanzarlos, y no figura como brecha

### Requirement: Regla de barrels
La regla de barrels SHALL vivir en `docs/conventions.md` (no en #53). Establece un `index.ts` por subcarpeta de feature, importado por la carpeta, y el documento SHALL decir que hoy no hay ninguno y que adoptarlos es un refactor aparte.

#### Scenario: Estado actual
- **WHEN** se lee la regla de barrels
- **THEN** aclara que ningún módulo de `src/modules/` tiene `index.ts` y que la regla aún no se cumple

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

### Requirement: Enforcement de nombres de archivo
La tabla de enforcement de `docs/conventions.md` SHALL nombrar las reglas de `eslint-plugin-check-file` en `error`, que controlan los nombres en kebab-case y la ubicación de DTOs y mappers. SHALL decir que no hay brecha y enlazar a `docs/architecture.md` para la estructura de carpetas, sin repetirla.

#### Scenario: Tabla de enforcement
- **WHEN** se lee la tabla de enforcement de `docs/conventions.md`
- **THEN** hay una fila para nombres y ubicación de archivos con severidad `error`

#### Scenario: Sin duplicar la estructura
- **WHEN** se busca la estructura de carpetas de un módulo en `docs/conventions.md`
- **THEN** solo hay un enlace a `docs/architecture.md`, no una copia de la estructura

### Requirement: Organización de declaraciones
`docs/conventions.md` SHALL indicar en qué carpeta va cada declaración: interfaces en `interfaces/`, type aliases en `types/`, constantes en `constants/` y funciones auxiliares en `utils/`. Las funciones con nombre SHALL escribirse con `function`. El documento SHALL decir que hoy no hay regla de lint que lo haga cumplir.

#### Scenario: Interfaz nueva
- **WHEN** se necesita declarar una interfaz propia de un módulo
- **THEN** el documento indica ubicarla en `interfaces/` del módulo
