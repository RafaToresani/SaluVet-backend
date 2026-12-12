# push-guard-hook Specification

## Purpose

Exigir la aprobación del usuario para cada `git push` que un agente de Claude Code pida desde sus tools de shell.

## Requirements

### Requirement: Pedir confirmación ante un git push
El hook SHALL responder a todo `git push` pedido desde las tools Bash o PowerShell, con o sin argumentos, con una decisión que hace que Claude Code pida confirmación al usuario antes de ejecutarlo.

#### Scenario: Push en Bash
- **WHEN** el agente ejecuta `git push origin main` en Bash
- **THEN** el hook pide confirmación

#### Scenario: Push en PowerShell
- **WHEN** el agente ejecuta `git push` en PowerShell
- **THEN** el hook pide confirmación

#### Scenario: Motivo visible
- **WHEN** el hook pide confirmación
- **THEN** informa que el pedido se debe a que el comando hace un push

### Requirement: Bloquear en modo bypassPermissions
En modo `bypassPermissions` el hook SHALL bloquear el `git push` e indicar al agente que no reintente y que avise al usuario que haga el push.

#### Scenario: Push en bypass
- **WHEN** el agente ejecuta `git push` en modo `bypassPermissions`
- **THEN** el hook bloquea el comando con ese mensaje

### Requirement: Reconocer las variantes de la invocación
El hook SHALL reconocer el push aunque haya variables de entorno delante, el ejecutable se escriba como `git.exe` o con su ruta, o haya opciones globales antes del subcomando.

#### Scenario: Opciones globales
- **WHEN** el agente ejecuta `git -c a=b push`, `git -C repo push` o `git --no-pager push`
- **THEN** el hook pide confirmación

#### Scenario: Ejecutable con extensión o ruta
- **WHEN** el agente ejecuta `git.exe push` o `/usr/bin/git push`
- **THEN** el hook pide confirmación

#### Scenario: Variable de entorno delante
- **WHEN** el agente ejecuta `GIT_TRACE=1 git push`
- **THEN** el hook pide confirmación

### Requirement: Evaluar cada comando de la línea
El hook SHALL evaluar por separado cada comando delimitado fuera de comillas por `&&`, `||`, `;`, `|`, `&`, saltos de línea, paréntesis o llaves, y SHALL tratar la línea como un push si alguno es un `git push`.

#### Scenario: Comandos encadenados
- **WHEN** el agente ejecuta `git add . && git push` o el mismo par unido por `;`, `||`, `|` o `&`
- **THEN** el hook pide confirmación

#### Scenario: Varias líneas
- **WHEN** el agente ejecuta `git add .` y en la línea siguiente `git push`
- **THEN** el hook pide confirmación

#### Scenario: Línea continuada
- **WHEN** el agente parte `git push` en dos líneas con `\` en Bash o con un acento grave en PowerShell
- **THEN** el hook pide confirmación

#### Scenario: Agrupado
- **WHEN** el agente ejecuta `(git push)` o `& { git push }`
- **THEN** el hook pide confirmación

#### Scenario: Después de un comentario con apóstrofo
- **WHEN** una línea termina en el comentario `# don't` y la siguiente es `git push`
- **THEN** el hook pide confirmación

### Requirement: Permitir lo que no es un push
El hook SHALL dejar seguir el flujo normal de permisos cuando ningún comando es un `git push`, incluso si el texto lo menciona entre comillas, en un comentario o como argumento de otro comando.

#### Scenario: Mención en un mensaje de commit
- **WHEN** el agente ejecuta `git commit -m "docs: explicar git push"`
- **THEN** el hook no interviene

#### Scenario: Mención como argumento o comentario
- **WHEN** el agente ejecuta `echo git push` o `git status # git push`
- **THEN** el hook no interviene

#### Scenario: Otros comandos de git
- **WHEN** el agente ejecuta `git stash push`, `git log` o `git status`
- **THEN** el hook no interviene

### Requirement: Fallar cerrado ante entrada ilegible
El hook SHALL bloquear el comando cuando no puede leer su entrada.

#### Scenario: Entrada vacía o inválida
- **WHEN** el hook recibe stdin vacío o un JSON inválido
- **THEN** bloquea
