# Reglas de proyecto

## Tickets de GitHub

Cada cambio vive en `openspec/changes/<nombre>/` y ahí está la spec. El ticket no la duplica.

### Crear tickets
- No crear ni editar nada en GitHub (issues, labels, épicas) hasta que el usuario diga "creá".
- Antes de redactar un borrador, buscar si ya existe un ticket del mismo tema:
  - Listar los issues en todos los estados (`gh issue list --state all`) y buscar por palabras clave.
  - Revisar también la checklist de la épica, porque puede haber un área sin issue que cubra el tema.
  - Si existe, no crear otro: mostrar el existente y proponer reutilizarlo o editarlo, o enlazarlo como evidencia.
  - En el borrador, indicar qué se buscó y que no hubo duplicados.
- Antes de crearlo, mostrar el texto del ticket para que lo revise.
- Si falta contexto, preguntar antes de suponer.

### Código de tipo
Todo ticket lleva un código, en el título como `[CÓDIGO] ...` y como label con el mismo nombre.

| Código | Para qué |
|---|---|
| `EPIC` | Agrupa sub-issues |
| `FEATURE` | Capacidad nueva |
| `BUG` | Algo que falla |
| `CHORE` | Mantenimiento sin cambio de comportamiento |
| `DOCS` | Documentación y guías |
| `TEST` | Tests y sensores |
| `SPIKE` | Investigación con tiempo acotado |
| `AUDIT` | Revisar y confirmar una hipótesis (A VERIFICAR) |

No usar `ISSUE` como código: es el nombre de todo ticket en GitHub y no distingue nada.

### Formato de un ticket detallado
Usar la plantilla `.github/ISSUE_TEMPLATE/ticket.md`:
- **Problema:** máximo 2 líneas, y por qué importa.
- **Evidencia:** archivo y línea, o "A VERIFICAR" si es una hipótesis sin confirmar.
- **Cambio de OpenSpec:** nombre en kebab-case.
- **Criterio de cierre:** cambio archivado y CI en verde.

### Qué no va en el ticket
- Scenarios, tareas de implementación ni código: van en la spec.
- Alcance que no figure en el área. Las ideas extra se anotan aparte, como sugerencia.

### Épica
- Una épica con una checklist corta de las áreas. Cada ítem lleva su código y, si ya existe, el enlace al issue.
- Solo las áreas priorizadas son sub-issues. El resto queda como una línea en la checklist.
- Los sub-issues se crean con `gh issue create --parent <n>`.

### Ramas
- Al iniciar un ticket, pasar a su rama antes de tocar nada.
- Formato: `tipo-idTicket/nombre-rama`.
  - `tipo`: el código del ticket en minúsculas (`chore`, `test`, `feature`, `bug`, `docs`, `spike`, `audit`).
  - `idTicket`: el número del issue.
  - `nombre-rama`: en kebab-case; por defecto, el nombre del cambio de OpenSpec.
- Ejemplo: `chore-27/add-ci-pipeline`.
- Crearla desde `main` actualizado.

### Cierre del ticket
- Después de que el usuario mergea el PR, verificar siempre que el ticket quedó cerrado (`gh issue view <n> --json state`).
- Si sigue abierto, avisar al usuario y proponer cerrarlo. No cerrarlo sin su OK.

### Idioma
Responder en español y dejar los términos técnicos en inglés.
