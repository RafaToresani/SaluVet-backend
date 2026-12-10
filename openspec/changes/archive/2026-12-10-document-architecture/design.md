# Design

## Context

Evidencia verificada en `main` (`91b6512`):
- **Módulos:** `src/modules/` tiene 8 módulos. Todos tienen `controllers/` y `services/`. `users` y `clinical-services` usan `dto/`, el resto `dtos/`. `auth` además tiene `strategies/`.
- **Mappers:** los 7 están en `src/common/mappers/` e importan los `*.response` de `src/modules/` (p. ej. `pet.mapper.ts:2`). `appointments.mappers.ts:9-11` compone los mappers de owner, pet y clinical-service.
- **Prisma:** `PrismaService` extiende `PrismaClient` y figura en `providers` de `app.module.ts:38` y de los 8 módulos. Son 9 instancias, cada una con su pool de conexiones.
- **Pipeline:** `src/config/configure-app.ts:10-23` define el prefijo `api/<versión>`, `LoggingInterceptor`, `ResponseInterceptor`, `HttpExceptionFilter` y `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`). `ResponseInterceptor` envuelve todo en `{ success, data, message: 'Solicitud exitosa', timestamp }`. El filter devuelve `{ success: false, data: null, message, statusCode, path, timestamp }`.
- **Seeds:** `AppModule.onApplicationBootstrap` crea el superadmin y carga `src/common/seeds/clinical-services.json` (`app.module.ts:48` y `:67-79`), que `nest-cli.json` copia a `dist`.
- **Enums de dominio:** están en `prisma/schema.prisma` (`EUserRole`, `EAppointmentStatus`, `EPetGender`, `EPetSpecies`, `EWeekDay`). El único enum fuera de Prisma es `SortOrder` (`src/common/utils/pagination/metaQueryDto.dto.ts:5`).
- **AGENTS.md:** 85 líneas; tope de 100 (`agent-guide`).

## Goals / Non-Goals

**Goals:** que un agente o contribuyente sepa dónde va cada archivo nuevo, qué puede importar de dónde y por qué el proyecto está como está.

**Non-Goals:** fijar barrels o capas de clean architecture (#60), y documentar endpoints o el modelo de datos, que ya están en Swagger y en `schema.prisma`.

## Decisions

- **Un solo `docs/architecture.md` en vez de ADRs:** hay pocas decisiones y ninguna en discusión. Cada una va con contexto / decisión / consecuencias, así que pasarlas a `docs/adr/` después es mecánico si #60 lo justifica. Se descartó ampliar "Carpetas" en `AGENTS.md`: mezclaría la guía de agentes con la documentación y rompería el tope de 100 líneas.
- **Mismo formato que `conventions.md`:** regla objetivo, estado actual y brecha con archivo y línea. El código nuevo cumple la estructura objetivo y el existente se corrige en tickets aparte.
- **`mappers/` obligatorio por módulo:** hoy todo módulo con response tiene un mapper. Ponerlo en el módulo invierte la dependencia actual (`common` → `modules`). Un módulo puede importar el mapper de otro para componer respuestas, como hace `appointments`. Se descartó dejarlos en `common`, porque `common` tendría que conocer todos los dominios.
- **Carpetas opcionales solo con contenido:** `types/`, `enums/`, `constants/` y `utils/` no se crean vacías. Sigue el principio de cambio mínimo y evita estructura especulativa.
- **`enums/` solo para valores que no persisten:** los de dominio ya tienen fuente única en `schema.prisma`. Duplicarlos en TypeScript abre la puerta a que diverjan.
- **Nombres kebab-case con sufijo por rol** (`create-pet.dto.ts`, `update-pet.dto.ts`, `pet.response.ts`, `pet.mapper.ts`, `pets.service.ts`): es la convención de los schematics de Nest, la que ya usan los controllers y services del repo. Se descartó el patrón actual de los DTOs (`petForCreationDto.dto.ts`), que repite "Dto" y mezcla camelCase.
- **`types/` en `common` en lugar de `interfaces/`:** el contenido son tipos de TypeScript y no siempre son `interface`. Queda como brecha.
- **Decisiones inferidas:** el autor original no está disponible. NestJS, Prisma, MySQL, el envelope por interceptor y los mappers como funciones puras se documentan con la razón más probable y la marca **inferida**. Si alguien confirma una, se quita la marca.
- **Envelope de respuesta: se documenta, no se cambia.** Las alternativas (quitarlo y responder el recurso con errores RFC 9457, o mantenerlo tipado en Swagger y con mensaje configurable) cambian el contrato de la API, así que se dejan como sugerencia para un ticket aparte.

## Risks / Trade-offs

- [El documento se desactualiza] → Las brechas citan archivo y línea, y cada ticket de refactor que las cierre actualiza el documento.
- [La estructura objetivo choca con lo que decida #60] → El documento aclara que #60 puede cambiar capas y barrels. La estructura por módulo es compatible con cualquiera de los dos resultados.
- [`AGENTS.md` supera 100 líneas] → La sección "Carpetas" se reduce a un resumen y el enlace; el detalle vive en `docs/architecture.md`.
