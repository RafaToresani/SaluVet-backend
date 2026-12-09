# Tasks

## 1. Crear AGENTS.md

- [ ] 1.1 Escribir `AGENTS.md` con las secciones del design (stack y Node, entorno, comandos de validación, mapa de carpetas, límites) y verificar que cada `npm run <script>` mencionado existe con `npm pkg get scripts`.
- [ ] 1.2 Mover a `AGENTS.md` las reglas de flujo de `CLAUDE.md` (tickets, ramas, cierre, idioma) sin cambiar su significado, y verificar comparando con `git show HEAD:CLAUDE.md` que ninguna regla se perdió.
- [ ] 1.3 Agregar la sección de referencias con enlaces Markdown a lo que ya existe (`README.md`, `docs/product/`), cada uno con "leer cuando...", y verificar que cada enlace resuelve a un archivo existente.
- [ ] 1.4 Verificar que los comandos de validación de `AGENTS.md` cubren todos los pasos del job `validate` y del job `integration` de `.github/workflows/ci.yml`, y que `wc -l AGENTS.md` no supera 100.

## 2. Reducir CLAUDE.md

- [ ] 2.1 Reemplazar el contenido de `CLAUDE.md` por el import `@AGENTS.md` y verificar con `cat CLAUDE.md` que no queda ninguna regla propia.
- [ ] 2.2 En una sesión nueva de Claude Code en el repo, verificar que se siguen cargando las reglas de tickets y ramas (por ejemplo, preguntando el formato de rama).

## 3. Validación

- [ ] 3.1 Verificar que `npm run lint:check`, `npm run build` y `npm test` siguen pasando (no se tocó código).
- [ ] 3.2 Abrir el pull request y verificar en Actions que el CI queda en verde.

## Workflow follow-up

- Cuando se archive `define-code-conventions` (#52), agregar a `AGENTS.md` el enlace a `docs/conventions.md` con su "leer cuando...".
- Cuando se archive `document-architecture` (#53), agregar el enlace a `docs/architecture.md` y revisar el mapa de carpetas para que no duplique ese documento.
- Archivar el change (`add-agents-md`) con el CI en verde y verificar que #28 quedó cerrado.
