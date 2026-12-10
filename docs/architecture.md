# Arquitectura

Cómo está organizado el proyecto, cómo debe organizarse el código nuevo y por qué. Igual que [conventions.md](conventions.md), separa la **estructura objetivo** (lo que cumple el código nuevo) del **estado actual** y lista las **brechas**, que se corrigen en tickets aparte.

Las reglas de tipos, imports y barrels están en [conventions.md](conventions.md). Capas y barrels pueden cambiar según lo que decida [#60](https://github.com/RafaToresani/SaluVet-backend/issues/60).

## Estructura actual

| Carpeta | Propósito |
|---|---|
| `src/modules/<módulo>/` | Un módulo de NestJS por dominio: `appointments`, `auth`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule`, `users`. |
| `src/common/` | Código transversal: `decorators`, `guards`, `filters`, `interceptors`, `interfaces`, `utils` (paginación, Swagger). Hoy también `mappers` y `seeds` (ver Brechas). |
| `src/config/` | `configuration.ts` (variables de entorno), `configure-app.ts` (pipeline global) y `prisma/` (`PrismaService`). |
| `prisma/` | `schema.prisma` (modelo y enums de dominio) y `migrations/`. |
| `generated/prisma/` | Cliente de Prisma generado por `npx prisma generate`. **No se edita a mano.** |
| `dist/` | Salida del build. **No se edita a mano.** |
| `test/integration/` | Tests contra una base real en Docker. Los unitarios (`*.spec.ts`) van junto al código. |

## Capas y recorrido de un request

```
HTTP → prefijo api/<versión>
     → guards de la ruta (JwtAuthGuard → RolesGuard)
     → ValidationPipe (DTO)
     → controller → service → PrismaService → MySQL
     → mapper (entidad → *.response)
     → ResponseInterceptor (envelope) → LoggingInterceptor (log)
errores en cualquier paso → HttpExceptionFilter
```

- **Pipeline global** (`src/config/configure-app.ts`): prefijo `api/<versión>`, `LoggingInterceptor`, `ResponseInterceptor`, `HttpExceptionFilter` y `ValidationPipe` con `whitelist`, `forbidNonWhitelisted` y `transform`. Los tests de integración lo reutilizan.
- **Guards por ruta:** `@UseGuards(JwtAuthGuard, RolesGuard)` y `@Roles(...)`. `JwtAuthGuard` (`src/common/guards/auth.guard.ts`) usa la `JwtStrategy` de `auth`; `RolesGuard` compara el rol del token con los de `@Roles`.
- **Controller:** recibe el DTO validado y delega. No accede a datos.
- **Service:** reglas de negocio y acceso a datos con `PrismaService`, sin repositorios intermedios.
- **Mapper:** función pura que convierte la entidad de Prisma en el `*.response` que se expone. Nunca se devuelve la entidad tal cual: por ejemplo, el hash de la contraseña no sale.
- **Respuesta:** éxito `{ success: true, data, message, timestamp }`; error `{ success: false, data: null, message, statusCode, path, timestamp }`. Las listas paginadas llevan `{ data, meta }` dentro de `data`.
- **Arranque:** `AppModule.onApplicationBootstrap` crea el superadmin desde el `.env` y carga los servicios clínicos del seed si la tabla está vacía.

## Estructura objetivo por módulo

La cumple todo módulo nuevo, y todo archivo que se toque de un módulo existente.

```
src/modules/pets/
├── pets.module.ts
├── controllers/   pets.controller.ts, pets.controller.spec.ts
├── services/      pets.service.ts, pets.service.spec.ts
├── dtos/          create-pet.dto.ts, update-pet.dto.ts, pet.response.ts
├── mappers/       pet.mapper.ts
├── types/         solo si hay tipos propios del módulo
├── enums/         solo enums que no están en Prisma
├── constants/     solo si hay constantes del módulo
└── utils/         solo si hay helpers del módulo
```

- **Carpetas obligatorias:** `controllers/`, `services/`, `dtos/` (siempre en plural) y `mappers/`. Un módulo puede sumar carpetas propias de su función, como `strategies/` en `auth`.
- **Carpetas opcionales:** `types/`, `enums/`, `constants/` y `utils/`. Se crean solo cuando tienen contenido, nunca vacías ni por las dudas.
- **Nombres de archivo:** kebab-case con sufijo por rol, como generan los schematics de Nest:

  | Rol | Nombre |
  |---|---|
  | DTO de entrada | `create-pet.dto.ts`, `update-pet.dto.ts`, `search-owner.dto.ts` |
  | Response | `pet.response.ts` |
  | Mapper | `pet.mapper.ts` |
  | Controller / Service | `pets.controller.ts` / `pets.service.ts` |
  | Módulo | `pets.module.ts` |
  | Test unitario | mismo nombre con `.spec.ts`, al lado |

- **Enums:** los valores de dominio (rol, estado de turno, género, especie, día) salen siempre de `generated/prisma`, que es la fuente única. `enums/` es solo para valores que no se guardan en la base, como `SortOrder`.

## Dirección de las dependencias

- **`src/common/` no importa de `src/modules/`.** `common` no conoce ningún dominio; los módulos dependen de `common`, nunca al revés.
- **Cada módulo es dueño de su dominio:** sus DTOs, responses, mappers, tipos y errores viven adentro del módulo.
- **Entre módulos:** un módulo usa otro importando su `Module` y el service que exporta. Para componer una respuesta puede importar el mapper y el response de otro módulo (por ejemplo, un turno incluye la mascota y el dueño). No usa sus services internos sin pasar por el `Module`.
- **`src/config/` es infraestructura:** los módulos pueden usarla, pero `config` no importa de `modules`.
- **Los providers de módulos globales se declaran una sola vez.** `ConfigService` lo provee `ConfigModule.forRoot({ isGlobal: true })` y `PrismaService` lo provee `PrismaModule` (global); los dos se importan una vez en `AppModule`. Los módulos los inyectan en sus services sin declararlos en `providers` ni importar su módulo: declararlos de nuevo crea otra instancia (en el caso de Prisma, otro cliente con su propio pool de conexiones). `test/integration/global-providers.int-spec.ts` lo verifica.

## Decisiones

Formato: contexto / decisión / consecuencias. **Inferida** marca una decisión cuyo porqué no confirmó el autor original: es la razón más probable, no una intención documentada. Si alguien la confirma, se quita la marca.

### NestJS — inferida
- **Contexto:** API REST con autenticación, roles, validación y documentación.
- **Decisión:** NestJS, con módulos, inyección de dependencias, guards, pipes e interceptors.
- **Consecuencias:** estructura predecible por módulo y Swagger integrado; a cambio, más boilerplate que un framework minimalista.

### Prisma como ORM — inferida
- **Contexto:** modelo relacional (dueños → mascotas → turnos → historia clínica) y TypeScript estricto.
- **Decisión:** Prisma, con schema declarativo, cliente generado y migraciones.
- **Consecuencias:** consultas tipadas y enums de dominio con fuente única en `schema.prisma`. A cambio, hay que regenerar el cliente cuando cambia el schema, y los services quedan acoplados a Prisma porque no hay repositorios.

### MySQL — inferida
- **Contexto:** datos relacionales con integridad referencial.
- **Decisión:** MySQL, probablemente por conocimiento previo y disponibilidad en hosting.
- **Consecuencias:** nada del código depende de MySQL en particular, así que cambiar de motor costaría poco.

### Envelope de respuesta por interceptor — inferida
- **Contexto:** se buscaba una forma única de respuesta para el frontend sin envolver a mano en cada controller.
- **Decisión:** `ResponseInterceptor` global envuelve el éxito y `HttpExceptionFilter` arma el error con la misma forma.
- **Consecuencias:** contrato uniforme y controllers simples. A cambio:
  - `success` repite el status HTTP;
  - `message` es un literal fijo;
  - Swagger no muestra la envoltura.

  Las alternativas (sacar el envelope y usar errores RFC 9457, o mantenerlo tipado en Swagger) cambian el contrato de la API y se deciden en un ticket aparte.

### Mappers como funciones puras — inferida
- **Contexto:** las entidades de Prisma incluyen campos que no se exponen (contraseña) y relaciones anidadas.
- **Decisión:** funciones puras `entidad → *.response`, sin clases ni librerías de mapeo.
- **Consecuencias:** fáciles de testear y de componer. La ubicación pasa a ser el módulo dueño (ver Estructura objetivo).

### Estructura objetivo por módulo
- **Contexto:** los mappers en `common` invierten la dependencia, los nombres de archivo son inconsistentes y no había una regla escrita (#53).
- **Decisión:** la estructura y los principios de este documento. Se descartaron DDD y CQRS: para un monolito de 8 módulos serían abstracción especulativa.
- **Consecuencias:** el código nuevo tiene un lugar claro. El existente se corrige de a poco (ver Brechas).

## Brechas

El código actual no cumple la estructura objetivo en estos puntos. No se corrigen acá: cada una va en el ticket indicado, que actualiza este documento al cerrarla.

| Brecha | Evidencia | Ticket |
|---|---|---|
| Los mappers viven en `common` e importan de `modules`. | `src/common/mappers/pet.mapper.ts:2`, `user.mapper.ts:2`, `owner.mappers.ts:2` (7 archivos) | `restructure-module-folders` (a crear) |
| `dto/` en lugar de `dtos/`. | `src/modules/users/dto/`, `src/modules/clinical-services/dto/` | `restructure-module-folders` (a crear) |
| Nombres de DTO en camelCase y con `Dto.dto`. | `src/modules/pets/dtos/petForCreationDto.dto.ts`, `src/common/utils/pagination/metaQueryDto.dto.ts` | `restructure-module-folders` (a crear) |
| Nombres de mapper mezclan singular y plural. | `pet.mapper.ts` y `owner.mappers.ts` en `src/common/mappers/` | `restructure-module-folders` (a crear) |
| `common/interfaces/` en lugar de `common/types/`. | `src/common/interfaces/api.response.ts` | `restructure-module-folders` (a crear) |
| El seed es un dato, no código compartido, y vive en `common`. | `src/common/seeds/clinical-services.json`, cargado en `src/app.module.ts:74` y copiado por `nest-cli.json` | `restructure-module-folders` (a crear) |
| El envelope no aparece en Swagger y su `message` es un literal fijo. | `src/common/interceptors/response.interceptor.ts:21`; `@ApiResponse` sin `type` en `pets.controller.ts:32` | a decidir |
