# Design

## Context

Hoy `CLAUDE.md` (63 líneas) tiene solo reglas de flujo: tickets, ramas, cierre e idioma. Los comandos, el entorno y la estructura no están escritos para un agente; viven en `README.md` (pensado para humanos) y en `.github/workflows/ci.yml`. `docs/` ya tiene `product/` (movido en el commit previo de esta rama); `conventions.md` y `architecture.md` los crean #52 y #53, que todavía no existen. Ver proposal.md - Why.

## Goals / Non-Goals

**Goals:**
- Una sola fuente de verdad que lean todas las herramientas.
- Que el contexto que se carga en cada sesión sea chico.

**Non-Goals:**
- Reescribir las reglas de flujo: se mueven sin cambiar su significado.
- Duplicar el contenido del `README.md`: `AGENTS.md` enlaza, no copia.

## Decisions

**1. `AGENTS.md` es la fuente y `CLAUDE.md` lo importa con `@AGENTS.md`.**
Alternativa: dos archivos con contenido propio. Se descarta porque divergen. Alternativa: symlink `CLAUDE.md` → `AGENTS.md`; se descarta porque en Windows requiere permisos y se rompe al clonar sin soporte de symlinks. El import `@` es nativo de Claude Code.

**2. Los enlaces a `docs/` son Markdown comunes, no `@docs/...`.**
`@` es una convención de Claude Code: otras herramientas no la entienden y además cargaría los documentos completos en cada sesión, anulando el motivo de separarlos. Cada enlace lleva "leer cuando...", para que el agente decida abrirlo según la tarea.

**3. Qué va en `AGENTS.md` y qué en una referencia.**
Va en `AGENTS.md` lo que aplica a casi toda tarea y es costoso equivocar: comandos, límites, flujo. El detalle (por qué una regla, ejemplos, estructura completa) va en `docs/`. Un hecho vive en un solo lugar; el otro lo enlaza.

**4. Estructura de `AGENTS.md`, en este orden:** stack y Node → entorno → comandos de validación → mapa de carpetas → flujo de trabajo (OpenSpec, tickets, ramas, cierre, idioma) → límites → referencias. Los comandos van arriba porque son lo primero que un agente necesita para comprobar su trabajo.

**5. Mapa de carpetas mínimo.** Una línea por carpeta de primer nivel relevante (`src/modules`, `src/common`, `src/config`, `prisma/`, `test/integration`, `openspec/`, `docs/`). La estructura interna de un módulo y sus porqués los documenta #53, no este cambio.

**6. Idioma:** español, igual que `CLAUDE.md`, con los términos técnicos en inglés (regla vigente).

**7. Enlaces a #52 y #53 diferidos.** Este cambio se entrega antes que esos dos. No se dejan enlaces rotos ni "próximamente": el índice solo enlaza lo existente (`README.md`, `docs/product/`), y la actualización queda como seguimiento.

## Risks / Trade-offs

- [El agente no abre las referencias] → cada enlace dice en qué tarea leerlo, y las reglas críticas quedan en `AGENTS.md`.
- [Los comandos se desactualizan al cambiar `package.json` o el CI] → la spec exige que coincidan; se verifica en las tareas y queda como chequeo manual al tocar scripts.
- [El import `@AGENTS.md` falla y Claude Code deja de ver las reglas de tickets] → verificar en una sesión nueva que las reglas siguen cargándose antes de dar el cambio por terminado.
- [Límite de 100 líneas se queda corto al sumar secciones] → si hace falta más, el exceso se mueve a una referencia en `docs/`, no se sube el límite.
