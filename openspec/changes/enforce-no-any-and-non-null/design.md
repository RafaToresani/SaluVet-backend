# Design

## Context

Ver proposal.md (Why). Estado verificado en `main`:
- `eslint.config.mjs:30`: `no-explicit-any` en `off`, puesto en `initial commit` (106c3fa). Es el valor por defecto del scaffold de `nest new`, no una decisión por los mocks.
- `no-non-null-assertion` no viene en `recommendedTypeChecked`. Al activarla, el lint encontró 5 `!` que el ticket no listaba: 3 en `app.module.ts` (config del superadmin), 1 en `schedule-config.service.ts` (lectura del config dentro de la transacción) y 1 en `clinical-services.service.ts` (`request.name!` con `name` opcional en el DTO de update).
- Hay 3 `any`. Los `expect.any(...)` de Jest no cuentan: son llamadas, no el tipo `any`.
- `response.interceptor.ts` redefine `ApiResponse` sin `timestamp`, aunque el `map` lo devuelve. `src/common/interfaces/api.response.ts` ya tiene la versión completa.
- `validateDayUpdate` es `private`. `jest.spyOn` solo acepta claves públicas, y por eso estaba el `as any`.

## Goals / Non-Goals

**Goals:** que `lint:check` falle ante `any` o `!`, y dejar `src/` y `test/` en cero casos sin silenciar reglas.

**Non-Goals:** `noImplicitAny` en `tsconfig.json`, subir de severidad las reglas en `warn` y refactorizar tests para que no espíen métodos privados.

## Decisions

- **`error` global, sin override para specs.** Solo hay un `any` en specs y se corrige fácil. Una regla más laxa en tests sería una excepción sin caso de uso. Alternativa descartada: `warn` en `*.spec.ts` por glob.
- **`Observable<unknown>` en el logger.** El interceptor no transforma el valor, así que `unknown` es exacto.
- **Reusar `ApiResponse` de `common/interfaces`.** Se borra la copia local y el tipo de retorno pasa a `Observable<ApiResponse<unknown>>`, que coincide con lo que se devuelve (incluido `timestamp`). Alternativa descartada: `T = unknown` en la copia local, que deja el duplicado.
- **Cast tipado en la spec.** Se usa `service as unknown as { validateDayUpdate: (...) => void }` y se mantiene el spy. Alternativas descartadas: validar por comportamiento, porque cambia lo que el test verifica, y hacer el método `public`, porque cambia la API del service para poder testearlo.
- **`getOrThrow` para la config del superadmin.** Reemplaza el `!` sin inventar defaults. Si falta la variable, falla en el bootstrap con el nombre de la clave, en vez de llegar a `createUser` con `undefined`. Alternativa descartada: una guarda que haga `return`, porque esconde una mala configuración.
- **`findUniqueOrThrow` en la transacción del schedule.** El registro se acaba de crear en la misma transacción, así que nunca es `null`. Si lo fuera, revierte la transacción en vez de devolver `null` tipado como no nulo.
- **Chequeo de nombre condicional en el update de clinical services.** `name` es opcional en `ClinicalServiceForUpdateDto`. Con `name: undefined`, el `where` de `findUnique` queda sin clave única y Prisma tira `PrismaClientValidationError` (verificado contra la base de test). Como no es una `HttpException`, el filtro global lo devuelve como 500. La guarda `if (request.name !== undefined)` sigue el mismo patrón que el armado de `dataToUpdate`. Es un bug fix: se cubre con un test unitario y la spec `lint-compliance` lo admite como excepción documentada.
- **Specs vigentes.** En `lint-compliance` se reemplaza "Reglas de lint intactas" (REMOVED + ADDED), porque un MODIFIED no puede quitar su scenario "Configuración sin cambios". En `code-conventions` se actualiza "Reglas prohibidas" y se elimina "Sin cambios fuera de la documentación", que era alcance de otro cambio.

## Risks / Trade-offs

- [Un `any` que el lint solo detecta con tipos, como un `any` implícito] → `noImplicitAny: false` sigue permitiendo `any` implícitos. Queda fuera de alcance y se anota como sugerencia aparte.
- [Arranque con variables del superadmin faltantes] → antes llegaba a `createUser` con `undefined`; ahora falla al arrancar. `.env.example` y el entorno de integración definen las tres variables.
- [Una librería externa que exige `any` en el futuro] → se resuelve con `unknown` y un type guard, no con `eslint-disable`.
