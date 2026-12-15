# Convenciones de código

Reglas de código del proyecto. Describen la regla y el estado actual: algunas todavía no las cumple el código ni las hace cumplir el lint. La limpieza es gradual y va en tickets aparte; hasta entonces, el código nuevo debe cumplirlas.

Enforcement actual (`eslint.config.mjs`, base `recommendedTypeChecked`):

| Regla | Lint |
|---|---|
| `local/no-comments` (regla local en `eslint.config.mjs`) | `error` |
| `@typescript-eslint/no-explicit-any` | `error` |
| `@typescript-eslint/no-non-null-assertion` | `error` |
| `no-console` (solo `src/`) | `error` |
| `no-restricted-imports` (aliases `src/`, `test/`, `generated/` y excepciones HTTP de NestJS) | `error` |
| `eslint-plugin-check-file` (nombres en kebab-case, DTOs en `dtos/`, mappers en `mappers/`) | `error` |
| `@typescript-eslint/no-floating-promises` | `warn` |
| `@typescript-eslint/no-unsafe-argument` | `warn` |
| Magic strings | sin regla |

## Tipos

- **Prohibido `any`.** Usar el tipo real, un genérico o `unknown`.
  - Enforcement: `no-explicit-any` en `error`, también en specs. Para acceder a un miembro privado en un test, castear a un tipo concreto (`service as unknown as { metodo: () => void }`), no a `any`.
  - Brecha: ninguna.
- **Prohibidas las non-null assertions (`!`).** Resolver el caso `null` con una guarda o una excepción.
  - Enforcement: `no-non-null-assertion` en `error`. Alternativas: `configService.getOrThrow`, `findUniqueOrThrow` de Prisma o una guarda explícita.
  - Brecha: ninguna.
- Las promesas se esperan o se manejan (`no-floating-promises`, `warn`); los argumentos no tipados se evitan (`no-unsafe-argument`, `warn`). Los `warn` no frenan el CI, pero no se agregan nuevos.
- Los valores de dominio se tipan con los enums de Prisma (ver Magic strings).

## Organización de archivos

- **Cada declaración en su carpeta**, dentro del módulo dueño o de `src/common/`:
  - `interface`: `interfaces/<tema>.interfaces.ts`.
  - `type`: `types/<tema>.types.ts`.
  - Constantes: `constants/<tema>.constants.ts`.
  - Funciones auxiliares: `utils/<tema>.utils.ts`.
- **Las funciones con nombre se escriben `function nombre()`**, no como constantes. Las arrow functions quedan para callbacks.
- Los DTOs y responses siguen en `dtos/`, y los errores en `errors/`. Las declaraciones locales de un test pueden quedar en el spec.
- Enforcement: ninguno.
- **Brecha:** código previo que no la cumple, p. ej. `JwtPayload` en `src/modules/auth/strategies/jwt.strategy.ts` y las interfaces de `src/common/types/` y `Roles` en `src/common/decorators/role.decorator.ts`. Se corrige al tocar cada archivo.

## Logs

- **Se loguea con el `Logger` de `@nestjs/common`** (`new Logger(MiClase.name)`), nunca con `console`. La salida es JSON y, dentro de un request, lleva su `reqId`.
  - Cada request ya deja su registro, con el status y, en los `5xx`, el error: no se vuelve a loguear en controllers ni services.
  - No se escriben contraseñas, tokens, bodies ni datos personales.
  - Enforcement: `no-console` en `error` para `src/`. Sobre los datos sensibles, ninguno.

## Magic strings

- **Prohibidos los literales con significado de negocio o de configuración.**
  - Valores de dominio (rol, estado de cita, género, especie, día): siempre el enum de `generated/prisma`, p. ej. `EUserRole.SUPERADMIN` en `src/app.module.ts`. El código ya lo cumple.
  - Enforcement: ninguno.
- **Errores.** Cada error se declara una sola vez, con `code` en `UPPER_SNAKE_CASE`, status y `message` en inglés, en `src/modules/<módulo>/errors/<módulo>.errors.ts` (los transversales, en `src/common/errors/`). Se lanza con `throw new AppException(UserErrors.NOT_FOUND)`. Los valores variables van en `params`.
  - El `code` es el contrato con quien consume la API: cambiar el texto es libre, renombrar un código rompe ese contrato. Los DTOs no definen mensajes propios.
  - Enforcement: `no-restricted-imports` en `error` rechaza las excepciones HTTP con nombre de `@nestjs/common` (`NotFoundException`, `BadRequestException` y las demás).
- **Brecha: defaults repetidos.** `metaQuery?.size ?? 10` y `page ?? 1` en `owners.service.ts:44-45` y `pets.service.ts:47-48`.
- **Brecha: literales de infraestructura.** `ROLES_KEY = 'roles'` (`src/common/decorators/role.decorator.ts:4`) y `'asc'`/`'desc'` en consultas Prisma de `appointments.service.ts`.

## Comentarios

- **Prohibidos.** El código se explica con nombres y estructura. Tampoco se deja código comentado.
- Enforcement: `local/no-comments` en `error`, definida en `eslint.config.mjs`, para todo `src/` y `test/`, specs incluidas. Rechaza `//`, `/* */` y JSDoc. Solo exceptúa las directivas que leen las herramientas: `eslint-disable*`, `eslint-enable`, `@ts-expect-error` y `/// <reference>`.
- Si un comentario parece necesario, el dato va en un nombre: una constante (`TEN_AM = minutesOfDay(10)` en vez de `600 // 10:00`), una variable o una función.
- Brecha: ninguna.

## Imports

- **Siempre relativos** (`./x`, `../x`), también para el cliente de Prisma (`../../../generated/prisma`) y para los mocks de `test/mocks/` desde un spec. No usar los aliases `src/...`, `test/...` ni `generated/...`.
- Enforcement: `no-restricted-imports` en `error` rechaza los imports y re-exports que empiezan con `src/`, `test/` o `generated/`. Además, `tsconfig.json` no declara `baseUrl` ni `paths`, así que un alias tampoco compila.
- Brecha: ninguna.

## Nombres de archivo

- Archivos `.ts` y carpetas de `src/` y `test/` en kebab-case, con sufijo por rol (`create-pet.dto.ts`, `pet.mapper.ts`). Todo `*.dto.ts` va en `dtos/` y todo `*.mapper.ts` en `mappers/`. La estructura de carpetas de un módulo está en [architecture.md](architecture.md).
- Enforcement: `eslint-plugin-check-file` en `error` (`filename-naming-convention`, `folder-naming-convention` y `folder-match-with-fex`).
- Brecha: ninguna.

## Barrels

- **Regla objetivo:** un `index.ts` por subcarpeta de cada feature (`dtos`, `controllers`, `services`), y se importa por la carpeta, no por el archivo.
- **Estado actual: no se cumple.** Ningún módulo de `src/modules/` tiene `index.ts`; hoy se importa desde el archivo que define cada símbolo.
- Adoptarla es un refactor grande y puede cambiar con la migración a clean architecture; está en estudio en [#60](https://github.com/RafaToresani/SaluVet-backend/issues/60) (tentativo). Hasta entonces, no crear `index.ts` sueltos.
- La estructura de carpetas y capas se describe en `docs/architecture.md` (#53); esta regla vive acá porque define cómo se importa.
