# Arquitectura

Cómo está organizado el proyecto, cómo debe organizarse el código nuevo y por qué. Igual que [conventions.md](conventions.md), separa la **estructura objetivo** (lo que cumple el código nuevo) del **estado actual** y lista las **brechas**, que se corrigen en tickets aparte.

Las reglas de tipos, imports y barrels están en [conventions.md](conventions.md). Capas y barrels pueden cambiar según lo que decida [#60](https://github.com/RafaToresani/SaluVet-backend/issues/60).

## Estructura actual

| Carpeta | Propósito |
|---|---|
| `src/modules/<módulo>/` | Un módulo de NestJS por dominio: `appointments`, `auth`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule`, `users`. |
| `src/common/` | Código transversal: `decorators`, `guards`, `filters`, `interceptors`, `types`, `utils` (paginación, Swagger). |
| `src/config/` | `configuration.ts` (variables de entorno y defaults), `env.validation.ts` (validación del entorno al arrancar), `configure-app.ts` (pipeline global) y `prisma/` (`PrismaService`). |
| `prisma/` | `schema.prisma` (modelo y enums de dominio) y `migrations/`. |
| `generated/prisma/` | Cliente de Prisma generado por `npx prisma generate`. **No se edita a mano.** |
| `dist/` | Salida del build. **No se edita a mano.** |
| `test/integration/` | Tests contra una base real en Docker. Los unitarios (`*.spec.ts`) van junto al código. |

## Capas y recorrido de un request

```
HTTP → pino-http (ID y registro del request)
     → helmet (headers de seguridad) y CORS
     → prefijo api/<versión>
     → AppThrottlerGuard (rate limiting global, APP_GUARD)
     → guards de la ruta (JwtAuthGuard → RolesGuard)
     → ValidationPipe (DTO)
     → controller → service → PrismaService → PostgreSQL
     → mapper (entidad → *.response)
     → ResponseInterceptor (envelope)
errores en cualquier paso → HttpExceptionFilter
```

- **Pipeline global** (`src/config/configure-app.ts`): `pino-http`, `helmet`, CORS (`CORS_ORIGINS`), prefijo `api/<versión>`, `ResponseInterceptor`, `HttpExceptionFilter` y `ValidationPipe` con `whitelist`, `forbidNonWhitelisted` y `transform`. Los tests de integración lo reutilizan.
- **Rate limiting:** `AppThrottlerGuard` (`src/common/guards/app-throttler.guard.ts`) corre en toda ruta antes de sus guards. Las rutas marcadas con `@AuthRateLimit()` suman un límite más estricto. Ver Rate limiting, headers y CORS en Decisiones.
- **Guards por ruta:** `@UseGuards(JwtAuthGuard, RolesGuard)` y `@Roles(...)`. `JwtAuthGuard` (`src/common/guards/auth.guard.ts`) usa la `JwtStrategy` de `auth`; `RolesGuard` compara el rol del token con los de `@Roles`. El token solo dura 15 minutos (ver Sesiones en Decisiones).
- **Controller:** recibe el DTO validado y delega. No accede a datos.
- **Service:** reglas de negocio y acceso a datos con `PrismaService`, sin repositorios intermedios.
- **Mapper:** función pura que convierte la entidad de Prisma en el `*.response` que se expone. Nunca se devuelve la entidad tal cual: por ejemplo, el hash de la contraseña no sale.
- **Respuesta:** éxito `{ success: true, data, message, timestamp }`; error `{ success: false, data: null, code, message, statusCode, path, timestamp }`, más `params` si el mensaje tiene valores variables y `errors` (`field`, `code`, `message`, `params`) en las fallas de validación. `message` va en inglés; la traducción es del consumidor, según `code`. Las listas paginadas llevan `{ data, meta }` dentro de `data`.
- **Arranque:** `ConfigModule` valida las variables de entorno con `validateEnv` (`src/config/env.validation.ts`); si falta una obligatoria o alguna es inválida, la app no arranca. Después, `AppModule.onApplicationBootstrap` crea el superadmin desde el `.env` y carga los servicios clínicos del seed si la tabla está vacía.

## Estructura objetivo por módulo

La cumple todo módulo nuevo, y todo archivo que se toque de un módulo existente.

```
src/modules/pets/
├── pets.module.ts
├── controllers/   pets.controller.ts, pets.controller.spec.ts
├── services/      pets.service.ts, pets.service.spec.ts
├── dtos/          create-pet.dto.ts, update-pet.dto.ts, pet.response.ts
├── mappers/       pet.mapper.ts
├── interfaces/    solo si hay interfaces propias del módulo
├── types/         solo si hay type aliases propios del módulo
├── enums/         solo enums que no están en Prisma
├── constants/     solo si hay constantes del módulo
└── utils/         solo si hay helpers del módulo
```

- **Carpetas obligatorias:** `controllers/`, `services/`, `dtos/` (siempre en plural) y `mappers/`. Un módulo puede sumar carpetas propias de su función, como `strategies/` en `auth`.
- **Carpetas opcionales:** `interfaces/`, `types/`, `enums/`, `constants/` y `utils/`. Se crean solo cuando tienen contenido, nunca vacías ni por las dudas.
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
- **Errores compartidos:** un módulo puede importar las definiciones de `errors/` de otro (por ejemplo, `UserErrors.NOT_FOUND`), porque son datos sin dependencias.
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

### PostgreSQL
- **Contexto:** datos relacionales con integridad referencial. El proyecto arrancó con MySQL, pero los servicios de despliegue gratuitos, como Render, ofrecen PostgreSQL y no MySQL (#107).
- **Decisión:** PostgreSQL. Se reemplazaron las migraciones de MySQL por una migración inicial nueva, sin datos que conservar.
- **Consecuencias:** PostgreSQL distingue mayúsculas y minúsculas. Por eso las búsquedas por texto usan `mode: 'insensitive'` y `UsersService` guarda y consulta el email en minúscula. Una base MySQL existente no pasa sola a PostgreSQL.

### Envelope de respuesta por interceptor — inferida
- **Contexto:** se buscaba una forma única de respuesta para el frontend sin envolver a mano en cada controller.
- **Decisión:** `ResponseInterceptor` global envuelve el éxito y `HttpExceptionFilter` arma el error con la misma forma.
- **Consecuencias:** contrato uniforme y controllers simples. A cambio:
  - `success` repite el status HTTP;
  - `message` es un literal fijo;
  - Swagger no muestra la envoltura.

  Las alternativas (sacar el envelope y usar errores RFC 9457, o mantenerlo tipado en Swagger) cambian el contrato de la API y se deciden en un ticket aparte.

### Logs estructurados con pino
- **Contexto:** los logs eran texto por consola, sin niveles ni relación entre un request y su error, y podían escribir datos personales (#94).
- **Decisión:** `pino-http`, montado en `configureApp` antes del body parser, y `nestjs-pino` para que los logs de la aplicación usen el mismo logger. Las opciones están en `src/config/logger.config.ts`. Cada request recibe un ID, que vuelve en `X-Request-Id`. Los serializers eligen qué campos escribir, en vez de ocultar algunos.
- **Consecuencias:** una línea JSON por request, con nivel según el status (`LOG_LEVEL` define el mínimo). No se ven bodies, headers ni query strings, y de un error de Prisma solo quedan tipo, código y stack. La salida en JSON se lee peor en desarrollo.

### Validación del entorno al arrancar
- **Contexto:** la app arrancaba sin variables críticas como `JWT_SECRET` o `DATABASE_URL` y fallaba recién al usarlas (#97).
- **Decisión:** `validate` de `ConfigModule` con una clase de `class-validator` (`EnvironmentVariables`), sin sumar `joi` ni `zod`. Solo valida: los defaults siguen en `configuration.ts`. Una opcional vacía cuenta como no definida. El error lista cada variable con su problema, sin su valor.
- **Consecuencias:** un error de configuración aparece al arrancar y nombra la variable. A cambio, cada variable se declara en dos lugares: `configuration.ts` (cómo se lee) y `EnvironmentVariables` (qué valores acepta), y una nueva se agrega en ambos y en `.env.example`.

### Rate limiting, headers y CORS
- **Contexto:** la API no limitaba requests (se podían probar contraseñas en `/auth/login` sin freno), no mandaba headers de seguridad ni definía CORS (#97).
- **Decisión:** `@nestjs/throttler` con dos límites por IP, en memoria: `global` en toda ruta (`RATE_LIMIT_MAX` cada `RATE_LIMIT_TTL_SECONDS`, 100 por minuto) y `auth` solo en las rutas con `@AuthRateLimit()`, hoy `login` y `refresh` (`AUTH_RATE_LIMIT_MAX`, 5 por minuto). `AppThrottlerGuard` responde `429` con `code` `RATE_LIMIT_EXCEEDED` y `Retry-After`; los headers propios de la librería se apagan. `helmet` con su configuración por defecto, más el favicon de Swagger en `img-src`. CORS solo para los orígenes de `CORS_ORIGINS`, sin `credentials` porque la API usa tokens en `Authorization`, y exponiendo `X-Request-Id` y `Retry-After`.
- **Consecuencias:** el `429` tiene el mismo contrato que el resto de los errores y los límites se ajustan por entorno (los tests de integración los suben). A cambio, los contadores no se comparten entre instancias ni sobreviven a un reinicio, y detrás de un proxy hace falta configurar `trust proxy` para que el límite sea por cliente y no por proxy. Una ruta nueva de autenticación debe llevar `@AuthRateLimit()`.

### Sesiones: access token corto y refresh token rotativo
- **Contexto:** el JWT se validaba solo por firma y vencimiento, así que un usuario desactivado o con otro rol conservaba el acceso hasta que vencía el token (#83).
- **Decisión:** el access token dura 15 minutos (`JWT_EXPIRES_IN`). Junto con él, `login` devuelve un refresh token opaco de 7 días (`JWT_REFRESH_EXPIRES_IN_DAYS`), guardado como hash SHA-256 en `refresh_tokens`. `POST /auth/refresh` lo rota: cada uso lo invalida y, si se reusa uno ya usado, se revoca toda la sesión. `POST /auth/logout` lo revoca, y desactivar a un usuario revoca todos los suyos. Al renovar se vuelve a leer al usuario: si está inactivo responde `401` y el access token nuevo lleva su rol actual.
- **Consecuencias:** no se consulta la base en cada request. A cambio, un access token vigente conserva el acceso y el rol anteriores hasta 15 minutos después de desactivar al usuario o cambiarle el rol. Sin ventana de gracia: un cliente que pierde la respuesta de un refresh debe iniciar sesión de nuevo. Los refresh tokens vencidos no se limpian y las sesiones no se revocan al cambiar la contraseña ni el rol; van en tickets aparte.

### Reserva de turnos: bloqueo por veterinario
- **Contexto:** la validación de solapamiento y la escritura iban separadas, así que dos solicitudes simultáneas podían ocupar el mismo horario (#86).
- **Decisión:** toda escritura que ocupa horario (crear, reprogramar o cambiar el estado) pasa por `AppointmentsService.withVetLock`, que abre una transacción y bloquea la fila del veterinario con `SELECT ... FOR UPDATE`. La validación y la escritura usan el cliente de esa transacción.
- **Consecuencias:** las reservas de un veterinario se ejecutan de a una, sin cambios de schema. La base no lo impide por sí sola: una escritura que no use `withVetLock` se saltea la garantía.

### Mappers como funciones puras — inferida
- **Contexto:** las entidades de Prisma incluyen campos que no se exponen (contraseña) y relaciones anidadas.
- **Decisión:** funciones puras `entidad → *.response`, sin clases ni librerías de mapeo.
- **Consecuencias:** fáciles de testear y de componer. La ubicación pasa a ser el módulo dueño (ver Estructura objetivo).

### Estructura objetivo por módulo
- **Contexto:** los mappers en `common` invierten la dependencia, los nombres de archivo son inconsistentes y no había una regla escrita (#53).
- **Decisión:** la estructura y los principios de este documento. Se descartaron DDD y CQRS: para un monolito de 8 módulos serían abstracción especulativa.
- **Consecuencias:** el código nuevo tiene un lugar claro. El existente se alineó en #67, y el lint hace cumplir los nombres de archivo y la ubicación de DTOs y mappers (ver [conventions.md](conventions.md)).

## Brechas

El código actual no cumple la estructura objetivo en estos puntos. No se corrigen acá: cada una va en el ticket indicado, que actualiza este documento al cerrarla.

| Brecha | Evidencia | Ticket |
|---|---|---|
| El envelope no aparece en Swagger y su `message` es un literal fijo. | `src/common/interceptors/response.interceptor.ts:20`; `@ApiResponse` sin `type` en `pets.controller.ts:32` | a decidir |
