# Convenciones de código

Reglas de código del proyecto. Describen la regla y el estado actual: algunas todavía no las cumple el código ni las hace cumplir el lint. La limpieza es gradual y va en tickets aparte; hasta entonces, el código nuevo debe cumplirlas.

Enforcement actual (`eslint.config.mjs`, base `recommendedTypeChecked`):

| Regla | Lint |
|---|---|
| `@typescript-eslint/no-explicit-any` | `off` |
| `@typescript-eslint/no-floating-promises` | `warn` |
| `@typescript-eslint/no-unsafe-argument` | `warn` |
| Non-null assertions, magic strings, comentarios, imports con alias | sin regla |

## Tipos

- **Prohibido `any`.** Usar el tipo real, un genérico o `unknown`.
  - Enforcement: ninguno (`no-explicit-any` en `off`). Está documentada, no se hace cumplir. Activarla y limpiar los casos es el [#56](https://github.com/RafaToresani/SaluVet-backend/issues/56).
  - Brecha: `src/common/interceptors/logger.interceptor.ts:15`, `src/common/interceptors/response.interceptor.ts:10` y, en specs, `src/modules/schedule/services/schedule-config.service.spec.ts:227`.
- **Prohibidas las non-null assertions (`!`).** Resolver el caso `null` con una guarda o una excepción.
  - Enforcement: ninguno (`no-non-null-assertion` no está en `recommendedTypeChecked`); se activa en [#56](https://github.com/RafaToresani/SaluVet-backend/issues/56).
  - Brecha: ninguna detectada en `src/`.
- Las promesas se esperan o se manejan (`no-floating-promises`, `warn`); los argumentos no tipados se evitan (`no-unsafe-argument`, `warn`). Los `warn` no frenan el CI, pero no se agregan nuevos.
- Los valores de dominio se tipan con los enums de Prisma (ver Magic strings).

## Magic strings

- **Prohibidos los literales con significado de negocio o de configuración.**
  - Valores de dominio (rol, estado de cita, género, especie, día): siempre el enum de `generated/prisma`, p. ej. `EUserRole.SUPERADMIN` en `src/app.module.ts`. El código ya lo cumple.
  - Enforcement: ninguno.
- **Brecha: mensajes de excepción inline.** Ej.: `throw new BadRequestException('El usuario no es un veterinario')` en `src/modules/appointments/services/appointments.service.ts:60`. `'Usuario no encontrado'` aparece 8 veces en distintos archivos. No se agregan constantes provisionales: la solución prevista es una librería de excepciones con traducciones ([#59](https://github.com/RafaToresani/SaluVet-backend/issues/59)).
- **Brecha: defaults repetidos.** `metaQuery?.size ?? 10` y `page ?? 1` en `owners.service.ts:44-45` y `pets.service.ts:47-48`.
- **Brecha: literales de infraestructura.** `ROLES_KEY = 'roles'` (`src/common/decorators/role.decorator.ts:4`) y `'asc'`/`'desc'` en consultas Prisma de `appointments.service.ts`.

## Comentarios

- **Prohibidos.** El código se explica con nombres y estructura. Tampoco se deja código comentado.
- Enforcement: ninguno. La limpieza y la regla de lint van en [#58](https://github.com/RafaToresani/SaluVet-backend/issues/58).
- Brecha: cabeceras con la ruta del archivo (`src/common/guards/auth.guard.ts:1`, `roles.guard.ts:1`, `response.interceptor.ts:1`, `swagger-custom.ts:1`, `jwt.strategy.ts:1`), comentarios explicativos (`http-exception.filter.ts:33`, `schedule-config.service.ts:31` y `:40`), un JSDoc (`authenticated-request.ts:4`) y código comentado (`auth.controller.ts:17`, `auth.service.ts:31`).

## Imports

- **Siempre relativos** (`./x`, `../x`). No usar el alias `src/...`.
- Enforcement: ninguno. La migración y la regla de lint van en [#57](https://github.com/RafaToresani/SaluVet-backend/issues/57).
- Brecha: 32 archivos de `src/` usan el alias, sobre todo `src/common/mappers/` y los imports entre módulos.

## Barrels

- **Regla objetivo:** un `index.ts` por subcarpeta de cada feature (`dtos`, `controllers`, `services`), y se importa por la carpeta, no por el archivo.
- **Estado actual: no se cumple.** Ningún módulo de `src/modules/` tiene `index.ts`; hoy se importa desde el archivo que define cada símbolo.
- Adoptarla es un refactor grande y puede cambiar con la migración a clean architecture; está en estudio en [#60](https://github.com/RafaToresani/SaluVet-backend/issues/60) (tentativo). Hasta entonces, no crear `index.ts` sueltos.
- La estructura de carpetas y capas se describe en `docs/architecture.md` (#53); esta regla vive acá porque define cómo se importa.
