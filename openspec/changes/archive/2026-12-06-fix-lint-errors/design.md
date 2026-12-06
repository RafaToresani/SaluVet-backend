# Design

## Context

Línea base medida sobre `main` (ver `proposal.md` para el motivo):

- `lint:check`: 1407 problemas (1396 errores, 11 warnings). 1276 son `prettier/prettier`; 1277 son corregibles con `--fix`. Los 130 restantes requieren cambios manuales.
- `build`: OK. `test`: 203 tests pasan, 3 fallan y 2 suites no compilan (#32, #33, #34).
- Config en `eslint.config.mjs`: `recommendedTypeChecked` + prettier. `no-explicit-any` está en `off`; `no-unsafe-argument` y `no-floating-promises` en `warn`.
- La mayoría de los `no-unsafe-*` viene de código que usa `context.switchToHttp().getRequest()` (devuelve `any`) en guards, interceptors, filters y decorators, y de `jwt.strategy.ts`.

## Goals / Non-Goals

**Goals:**
- `lint:check` con cero errores y cero warnings.
- Diff de lógica pequeño y revisable; el formato, aislado.

**Non-Goals:**
- Cambiar reglas o severidades, o agregar `eslint-disable`.
- Arreglar los tests que fallan (#32 a #34).
- Refactorizar más allá de lo que pide cada regla.

## Decisions

1. **Dos tandas, dos commits.** Primero el formateo automático (`eslint --fix`, que aplica prettier) y después las correcciones manuales. Así el diff de formato (grande y mecánico) se puede revisar o saltear aparte. *Alternativa:* un solo commit; descartada porque esconde los cambios reales.
2. **Tipar en vez de silenciar.** Los `any` del request se resuelven con un tipo compartido para el request autenticado (por ejemplo `Request` de Express extendido con `user`), en vez de `eslint-disable`. *Alternativa:* bajar las reglas a `warn`/`off`; descartada porque debilita el sensor que justamente se está armando.
3. **Sin uso → se elimina.** Imports y variables sin uso se borran. Si un parámetro no se usa pero es obligatorio por la firma (por ejemplo en un interceptor o un guard), se evalúa caso por caso, sin renombrar con `_` por defecto salvo que la config lo permita.
4. **`require-await`:** si la función no espera nada, se quita `async` y se devuelve la promesa o el valor tal cual; hay que cuidar que los callers no dependan de que siga devolviendo `Promise`.
5. **`unbound-method` en specs:** se resuelve con funciones flecha o referencias a mocks tipados, sin cambiar la intención del test.
6. **`no-floating-promises` en `main.ts`:** `void bootstrap()`.
7. **`@types/passport-jwt` como devDependency.** Sin esos tipos, `ExtractJwt` y `Strategy` se resuelven como `error` y `jwt.strategy.ts` no se puede tipar sin `eslint-disable`. Con los tipos, `secretOrKey` exige `string`, así que se usa `getOrThrow` (si falta `JWT_SECRET` la app sigue fallando al arrancar). *Alternativa:* `eslint-disable`; descartada por la spec.
8. **Specs que no compilan (#34).** `schedule-config.service.spec.ts` y `appointments.service.spec.ts` usan nombres de enum que ya no existen (`EWeekDay.MONDAY`, `EUserRole.ADMIN`), y eso genera tipos `error` que el lint reporta. Su lint se cierra después de #34, no acá.
9. **Orden de trabajo por riesgo:** formato → sin uso → `src/common` → auth → resto de `src` → specs/mocks. Después de cada grupo: `lint:check` (conteo baja), `build` y `test` (sin regresiones).

## Risks / Trade-offs

- **Conflictos con #32, #33, #34**, que tocan specs de Auth, Pets, Schedule y Appointments → #34 se hace antes del cierre de #35, sobre esta rama, para no pelear con el formateo.
- **Un `any` tipado mal puede esconder un bug** (por ejemplo, `req.user` con otra forma) → revisar `jwt.strategy.ts` y los guards contra el payload real del JWT.
- **Quitar `async` cambia el tipo de retorno** si alguien lo espera como `Promise` → verificar con `build` y con los tests de cada módulo.
- **Prettier puede reformatear archivos que ya tienen cambios en otras ramas** → el diff de formato se hace de una vez y se mergea rápido.
