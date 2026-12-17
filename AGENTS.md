# AGENTS.md

Guía para agentes de código en SaluVet-backend. Es la única fuente: `CLAUDE.md` solo la importa.

## Stack y entorno
- NestJS 11, Prisma 6, PostgreSQL, Jest. Versión de Node en `.nvmrc`.
- Crear `.env` a partir de `.env.example`.
- Correr `npx prisma generate` tras clonar o cambiar `prisma/schema.prisma`.
- Los tests de integración necesitan Docker.

## Validar un cambio
Mismos pasos que el CI (`.github/workflows/ci.yml`). Un cambio no está listo hasta que pasan.
- `npm ci`, e `npx prisma generate` si cambió el schema.
- `npm run lint:check`: lint de solo lectura. No usar `npm run lint`: corrige y modifica archivos.
- `npm run build`
- `npm test`: tests unitarios (`*.spec.ts` junto al código).
- `npm run test:db:up`, luego `npm run test:integration`, y al terminar `npm run test:db:down`.
- `npm run migrate:check-risky`, y si cambió el schema, `migrate:check-drift` con la base de test levantada (ver [docs/migrations.md](docs/migrations.md)).

## Carpetas
- `src/modules/<módulo>/`: un módulo por dominio. `src/common/`: código transversal. `src/config/`: configuración y Prisma.
- `prisma/`: schema y migraciones. `test/integration/`: tests con base real. `openspec/`: specs y cambios. `docs/`: documentación.
- Estructura de cada módulo, nombres de archivo y dirección de las dependencias: ver [docs/architecture.md](docs/architecture.md).

## Errores e idioma de la API
- Todavía no hay frontend: un cambio de contrato no rompe consumidores. No preguntarlo.
- Los errores llevan un `code` estable y el `message` va en inglés. La API no traduce; lo hará el frontend según el `code`. Cómo declararlos: ver [docs/conventions.md](docs/conventions.md).

## Límites
- No editar a mano `.env`, `generated/` ni `dist/`.
- No hacer push ni merge sin que el usuario lo pida.
- Preguntar antes de generar una migración riesgosa (borra o renombra tablas o columnas, cambia un tipo, agrega una columna obligatoria sin default o modifica datos), explicando qué se pierde o qué puede fallar. No agregar una migración a `prisma/reviewed-migrations.json` sin el OK del usuario.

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
- `EPIC`: agrupa sub-issues. `FEATURE`: capacidad nueva. `BUG`: algo que falla.
- `CHORE`: mantenimiento sin cambio de comportamiento. `DOCS`: documentación y guías.
- `TEST`: tests y sensores. `SPIKE`: investigación con tiempo acotado.
- `AUDIT`: revisar y confirmar una hipótesis (A VERIFICAR).
- No usar `ISSUE` como código: es el nombre de todo ticket en GitHub y no distingue nada.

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
- Formato: `tipo-idTicket/nombre-rama`, creada desde `main` actualizado. Ejemplo: `chore-27/add-ci-pipeline`.
  - `tipo`: el código del ticket en minúsculas (`chore`, `test`, `feature`, `bug`, `docs`, `spike`, `audit`).
  - `idTicket`: el número del issue.
  - `nombre-rama`: en kebab-case; por defecto, el nombre del cambio de OpenSpec.

### Cierre del ticket
- Después de que el usuario mergea el PR, verificar siempre que el ticket quedó cerrado (`gh issue view <n> --json state`).
- Si sigue abierto, avisar al usuario y proponer cerrarlo. No cerrarlo sin su OK.

### Idioma
Responder en español y dejar los términos técnicos en inglés.

## Referencias
- [README.md](README.md): instalación y puesta en marcha. Leer para levantar el proyecto desde cero.
- [docs/conventions.md](docs/conventions.md): reglas de código (tipos, magic strings, comentarios, imports, barrels) y qué hace cumplir el lint. Leer antes de escribir o modificar código.
- [docs/architecture.md](docs/architecture.md): estructura actual y objetivo, recorrido de un request, decisiones y brechas. Leer antes de crear un módulo o archivo nuevo, o de cambiar la estructura.
- [docs/migrations.md](docs/migrations.md): flujo de migraciones, migraciones riesgosas y controles. Leer antes de cambiar `prisma/schema.prisma`.
- [openspec/specs/](openspec/specs/): comportamiento vigente. Leer antes de cambiar algo que ya tiene spec.
- [docs/product/user-stories.md](docs/product/user-stories.md): historias de usuario. Leer al definir o validar funcionalidad.
- [docs/product/bitacora.md](docs/product/bitacora.md): avance por fecha e historias realizadas. Leer para saber qué ya se implementó.
