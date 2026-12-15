# Design

## Context

`ConfigModule.forRoot` en `src/app.module.ts` carga `src/config/configuration.ts`, que lee `process.env` sin comprobar nada y aplica los valores por defecto de las opcionales. Las obligatorias se descubren tarde: `getOrThrow('jwt.secret')` al construir `JwtStrategy`, `getOrThrow('superAdmin.*')` en `onApplicationBootstrap`, y `DATABASE_URL` cuando Prisma conecta. `resetPassword` se lee con `get`, así que su falta solo aparece al resetear una contraseña. Ver `proposal.md` y la spec delta de `app-configuration`.

## Goals / Non-Goals

**Goals:** un solo punto, al arrancar, que valida todo el entorno y reporta todos los problemas juntos.

**Non-Goals:** cambiar cómo los módulos leen la configuración (siguen usando `ConfigService` con las claves de `configuration.ts`).

## Decisions

### `validate` de `ConfigModule` con `class-validator`
Un archivo nuevo, `src/config/env.validation.ts`, exporta una clase `EnvironmentVariables` con los decorators de cada variable y una función `validateEnv(config)` que se pasa como `validate` a `ConfigModule.forRoot`. Convierte con `plainToInstance`, valida con `validateSync` y, si hay errores, lanza un solo `Error`.

Alternativas: `validationSchema` con `joi`, que es la opción de la documentación de Nest, o `zod`. Las dos suman una dependencia para algo que `class-validator`, ya usado en los DTOs, resuelve con el mismo estilo de decorators.

### La validación solo valida; los defaults siguen en `configuration.ts`
`validateEnv` devuelve el `config` recibido sin modificar. Los valores por defecto y la conversión a número siguen en `configuration.ts`, así hay un solo lugar para cada default. La clase solo describe qué valores son aceptables.

Alternativa descartada: devolver la instancia convertida y mover los defaults a la clase. Obliga a cambiar `configuration.ts` y a tener los defaults en dos lugares durante la transición, sin beneficio para este cambio.

### Una opcional vacía cuenta como no definida
`configuration.ts` ya trata `PORT=` o `LOG_LEVEL=` como ausentes y usa el default. La validación respeta eso: las opcionales se validan solo si tienen un valor no vacío (`ValidateIf`). Las obligatorias usan `IsNotEmpty`, así una vacía falla.

### Formatos
- `DATABASE_URL`: `Matches(/^mysql:\/\/.+/)`. Se descarta `IsUrl`, que rechaza hosts como `mysql` o contraseñas con caracteres especiales que la URL de Prisma acepta.
- `SUPERADMIN_EMAIL`: `IsEmail`.
- `PORT`, `JWT_REFRESH_EXPIRES_IN_DAYS`, `SCHEDULE_CONFIG_*`: deben ser enteros en el rango de la spec. Se validan sobre el string con un patrón de dígitos y luego el rango, para no aceptar `3000abc` (que `parseInt` sí acepta).
- `LOG_LEVEL`: `IsIn` con los niveles de `pino` (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`), en una constante de `src/config/constants/logger.constants.ts`.

### Mensaje sin valores
El mensaje se arma con el nombre de cada variable (`property`) y los textos de `constraints`, uno por línea, después de `Invalid environment configuration:`. Nunca se usa `error.value`. Los mensajes por defecto de `class-validator` no incluyen el valor; los decorators con mensaje propio tampoco lo incluirán. Va en inglés, como el resto de los errores.

No es un error HTTP: no lleva `code` de `docs/conventions.md`. Corta el arranque antes de que haya requests.

### `expandVariables: true`
`.env.example` arma `DATABASE_URL` con `${DATABASE_TYPE}://...`. Hoy funciona porque Prisma carga y expande el `.env` por su cuenta; `ConfigModule` no lo expande. Con `expandVariables: true` la validación ve el mismo valor que usa Prisma, en vez de un `${...}` literal que no pasaría el patrón `mysql://`.

## Risks / Trade-offs

- [Un `.env` local que hoy arranca deja de arrancar, por ejemplo con `SUPERADMIN_EMAIL` sin formato de email] → es el objetivo; el mensaje dice qué variable corregir. Se avisa en el PR.
- [La lista de variables queda en dos lugares: `configuration.ts` y `EnvironmentVariables`] → el test unitario cubre cada obligatoria; una variable nueva requiere tocar ambos, y queda anotado en `docs/architecture.md`.
- [Las variables que define el sistema y no se validan siguen pasando al `ConfigService`] → no se usa `whitelist`: el entorno del sistema tiene muchas variables ajenas a la aplicación.
