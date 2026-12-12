# Proposal

Ticket: [#29](https://github.com/RafaToresani/SaluVet-backend/issues/29) · Rama: `docs-29/add-push-guard-hook`

## Why

`AGENTS.md` pide no hacer push sin que el usuario lo pida, pero nada lo hace cumplir. El repo de práctica tiene un hook que bloquea el push, pero impide también los pedidos por el usuario y deja pasar PowerShell, los comandos en varias líneas y otras formas habituales.

## What Changes

- Agregar un hook `PreToolUse` de Claude Code en `.claude/`, portado del repo de práctica, que ante un `git push` en las tools Bash o PowerShell pide confirmación al usuario.
- En modo `bypassPermissions`, bloquear el push.
- Endurecer la detección: saltos de línea, `&`, paréntesis y llaves, variables de entorno delante, `git.exe` o ruta completa, opciones globales como `-c`, y comentarios de shell.
- Sumar tests en `test/hooks/` e incluir esa carpeta en `npm test`.

Fuera de alcance: branch protection en GitHub, `gh pr merge` y otros comandos de `gh`, scripts que pusheen por dentro, y hooks para otros agentes.

## Capabilities

### New Capabilities
- `push-guard-hook`: exigir la aprobación del usuario para cada `git push` que el agente pida desde sus tools de shell.

### Modified Capabilities
<!-- Ninguna: la regla de `agent-guide` sobre push no cambia. -->

## Impact

- Nuevos: `.claude/settings.json`, `.claude/hooks/block-push.js`, `test/hooks/block-push.spec.ts`.
- Modificado: `package.json` (`roots` de Jest).
- Sin cambios en `src/`, `AGENTS.md` ni dependencias nuevas.
