# Proposal

Ticket: [#28](https://github.com/RafaToresani/SaluVet-backend/issues/28) · Rama: `docs-28/add-agents-md`

## Why

No hay una guía que le diga a un agente cómo trabajar en el repo, así que cada sesión parte de cero. Hoy solo existe `CLAUDE.md`, que cubre tickets, ramas e idioma pero no dice cómo validar un cambio ni cómo se organiza el código, y es específico de Claude Code: otras herramientas no lo leen.

## What Changes

- Crear `AGENTS.md` en la raíz como **fuente única** de la guía para agentes, en español, corto (objetivo: ~80 líneas) y centrado en lo que un agente no deduce leyendo el código:
  - Stack y versión de Node (`.nvmrc`).
  - Comandos de validación, los mismos que corre el CI, y cuándo usar cada uno.
  - Entorno: `.env` desde `.env.example`, `npx prisma generate` tras clonar o tocar el schema, Docker para los tests de integración.
  - Mapa mínimo de carpetas.
  - Flujo de trabajo (OpenSpec, tickets, ramas, idioma), movido desde `CLAUDE.md` sin cambiar las reglas.
  - Límites: no tocar `.env`, `generated/` ni `dist/`; no hacer push ni merge sin que se pida.
  - Un índice de referencias en `docs/` con una frase de cuándo leer cada una.
- Reducir `CLAUDE.md` a un import de `AGENTS.md` (`@AGENTS.md`), para que Claude Code y las demás herramientas lean lo mismo.
- El índice de referencias queda **sin enlaces a `docs/conventions.md` y `docs/architecture.md`**: esos documentos los crean #52 y #53. Los enlaces se agregan cuando esos cambios se archiven (tarea de seguimiento).

Fuera de alcance: escribir `conventions.md` y `architecture.md` (#52, #53), el hook anti-push (#29), activar reglas de lint, y cualquier cambio de código en `src/`.

## Capabilities

### New Capabilities
- `agent-guide`: guía de trabajo para agentes de código en la raíz del repo, con una única fuente de verdad que las herramientas específicas importan.

### Modified Capabilities
<!-- Ninguna: no hay specs previas sobre guías para agentes. -->

## Impact

- Archivos: `AGENTS.md` (nuevo), `CLAUDE.md` (pasa a ser un import).
- Sin cambios en código, dependencias ni CI. El CI debe seguir en verde.
- Riesgo: el contenido de `CLAUDE.md` se mueve a `AGENTS.md`; hay que verificar que Claude Code sigue viendo las reglas de tickets y ramas tras el import.
- Mantenimiento: los comandos documentados pueden quedar desactualizados si cambian los scripts de `package.json`; la spec exige que coincidan.
