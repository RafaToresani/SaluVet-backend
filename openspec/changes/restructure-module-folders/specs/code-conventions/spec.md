## ADDED Requirements

### Requirement: Enforcement de nombres de archivo
La tabla de enforcement de `docs/conventions.md` SHALL nombrar las reglas de `eslint-plugin-check-file` en `error`, que controlan los nombres en kebab-case y la ubicación de DTOs y mappers. SHALL decir que no hay brecha y enlazar a `docs/architecture.md` para la estructura de carpetas, sin repetirla.

#### Scenario: Tabla de enforcement
- **WHEN** se lee la tabla de enforcement de `docs/conventions.md`
- **THEN** hay una fila para nombres y ubicación de archivos con severidad `error`

#### Scenario: Sin duplicar la estructura
- **WHEN** se busca la estructura de carpetas de un módulo en `docs/conventions.md`
- **THEN** solo hay un enlace a `docs/architecture.md`, no una copia de la estructura
