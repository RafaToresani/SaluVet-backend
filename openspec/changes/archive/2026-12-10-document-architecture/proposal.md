# Proposal

Ticket: [#53](https://github.com/RafaToresani/SaluVet-backend/issues/53) · Rama: `docs-53/document-architecture`

## Why

La estructura del proyecto y el porqué de sus decisiones solo se deducen leyendo el código. Por eso cualquier cambio estructural parte de adivinar la intención. Además, `docs/conventions.md` ya enlaza a `docs/architecture.md` (#53), que no existe, y #60 (barrels y clean architecture) depende de que la estructura esté definida.

## What Changes

- Crear `docs/architecture.md`, en español con términos técnicos en inglés, con:
  - **Estructura actual:** `src/modules/<módulo>/`, `src/common/`, `src/config/`, `prisma/`, `test/integration/` y `generated/`, con el propósito de cada una.
  - **Capas y flujo de un request:** controller → service → `PrismaService`. Pipeline global de `configureApp`: prefijo `api/<versión>`, `LoggingInterceptor`, `ResponseInterceptor`, `HttpExceptionFilter`, `ValidationPipe`. Guards por ruta (`AuthGuard`, `RolesGuard`). Seeds al arrancar en `AppModule`.
  - **Estructura objetivo por módulo:** `controllers/`, `services/`, `dtos/` y `mappers/` siempre presentes, y `types/`, `enums/`, `constants/` y `utils/` solo si tienen contenido. Nombres de archivo en kebab-case con sufijo por rol (`create-pet.dto.ts`, `pet.response.ts`, `pet.mapper.ts`).
  - **Principios de dependencias:** `common/` no depende de `modules/`; cada módulo es dueño de sus mappers, tipos y errores; los valores de dominio salen de los enums de `generated/prisma` y `enums/` es solo para los que no persisten; carpetas solo con contenido.
  - **Decisiones:** cada una en formato contexto / decisión / consecuencias. Las que no confirmó el autor original se marcan **inferida**: NestJS, Prisma, MySQL, envelope de respuesta por interceptor y mappers como funciones puras.
  - **Brechas conocidas,** con archivo y línea, sin corregirlas:
    - mappers en `src/common/mappers/` que importan de `modules/`;
    - `dto/` en lugar de `dtos/` en `users` y `clinical-services`;
    - nombres de archivo en camelCase con `Dto.dto`;
    - `PrismaService` instanciado en 9 módulos;
    - seed JSON en `src/common/seeds/`;
    - `interfaces/` en lugar de `types/` en `common`;
    - envelope de respuesta sin reflejo en Swagger.
- Agregar en `AGENTS.md` el enlace a `docs/architecture.md` con su "leer cuando..." y reducir la sección "Carpetas" a un resumen. `AGENTS.md` sigue en 100 líneas o menos.

Fuera de alcance: mover o renombrar archivos, el `PrismaModule` global, cambiar el envelope, barrels (#60) y cualquier cambio en `src/`. Los refactors se proponen como tickets aparte y no se crean sin "creá":
- `[CHORE] restructure-module-folders`;
- `[BUG] add-global-prisma-module`;
- y, a decidir, una mejora del envelope de respuesta.

## Capabilities

### New Capabilities
- `architecture-guide`: documento de arquitectura del proyecto en `docs/architecture.md` (estructura actual y objetivo, principios de dependencias, decisiones y brechas), enlazado desde `AGENTS.md`.

### Modified Capabilities
<!-- Ninguna. `agent-guide` ya exige enlazar las referencias de `docs/` con su "leer cuando..." y el tope de 100 líneas; acá solo se cumple. `code-conventions` ya remite la estructura a `docs/architecture.md`. -->

## Impact

- Archivos: `docs/architecture.md` (nuevo) y `AGENTS.md` (sección Carpetas y Referencias).
- Sin cambios en código, dependencias, lint ni CI.
- Riesgo: el documento puede desactualizarse. Las brechas se citan con archivo y línea, y la estructura objetivo es la referencia para el código nuevo.
