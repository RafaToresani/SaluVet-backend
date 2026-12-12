# Design

## Context

El hook de origen (`practicas-ia-agents/.claude/hooks/block-push.js`) tokeniza el comando respetando comillas, lo parte en segmentos y sale con código `2` si alguno es `git push`. Solo atiende la tool Bash. En este repo Jest busca tests solo en `src/`, y el build y el lint ya cubren `test/` como corresponde.

## Goals / Non-Goals

**Goals:** que ningún push que un agente escribe por costumbre salga sin aprobación, sin molestar con comandos que solo lo mencionan.

**Non-Goals:** ser una barrera de seguridad frente a alguien que quiera esquivarlo.

## Decisions

- **Responder `permissionDecision: "ask"`** (código `0` y JSON en stdout), en vez de bloquear. La aprobación la da el usuario en el prompt y no depende de que el agente interprete si se lo pidieron. Un bloqueo con excepción por variable o archivo se descartó porque el agente podría activarla.
- **Bloquear en `bypassPermissions`** (`permission_mode` en la entrada del hook). La documentación dice que en auto mode el `ask` abre el prompt, pero no dice qué hace en este modo.
- **Extender el tokenizador propio**, en vez de `permissions.ask` (compara texto y se esquiva con cualquier variante) o de sumar un parser de shell (dependencia para un hook que tiene que correr sin instalar nada).
- **Un solo tokenizador para Bash y PowerShell.** El matcher es `Bash|PowerShell`. Solo se distinguen en el carácter de continuación de línea (`\` en Bash, acento grave en PowerShell), porque una ruta de PowerShell terminada en `\` uniría dos comandos.
- **Saltar las opciones globales de forma genérica:** toda opción que empiece con `-` antes del subcomando, consumiendo también el valor de `-C`, `-c`, `--git-dir`, `--work-tree` y `--namespace`. Evita mantener una lista cerrada.
- **Fallar cerrado** (código `2`) ante entrada ilegible o un error inesperado del script, porque otro código de error deja pasar el comando.
- **Tests en `test/hooks/`** con `roots` de Jest apuntando a `src/` y `test/hooks/`. Junto al hook (como en el repo de práctica) quedarían fuera del lint.
- **Script sin comentarios**, por la convención del repo.

## Risks / Trade-offs

- La documentación no detalla el `ask` en los modos `default` y `acceptEdits` → se verifica a mano antes de cerrar.
- Un heredoc sin comillas con una línea que empiece en `git push` pide confirmación de más → el usuario la aprueba.
- Un heredoc con un apóstrofo suelto puede ocultar un push posterior → límite conocido.
- Pasan alias de git, wrappers (`bash -c`, `env`, `xargs`), `$(...)` dentro de comillas dobles, variables y scripts → fuera de alcance. La protección real de `main` es la de GitHub.
- Tampoco se reconoce el push detrás de `then`, `do`, `!` o `time`, en una asignación de PowerShell (`$out = git push`) ni con `$(...)` sin comillas como valor de una opción (`git -C $(pwd) push`) → límite conocido.
- Si `node` no está en el PATH el hook no frena nada → la versión de Node ya es requisito del proyecto.
- Solo aplica a Claude Code → otros agentes siguen teniendo la regla de `AGENTS.md`.
