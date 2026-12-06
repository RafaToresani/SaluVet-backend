# Tasks

Línea base: `tsc --noEmit` = 12 errores (2 archivos) · `test` = 203 pasan / 3 fallan / 5 suites fallan (2 sin compilar). Tras compilar (tarea 1.2): 266 pasan / 9 fallan; 6 de esos son del reloj.

## 1. Schedule y Appointments

- [x] 1.1 En `schedule-config.service.spec.ts`: `MONDAY`/`TUESDAY` → `LUNES`/`MARTES`, `EUserRole.ADMIN` → `RECEPCIONISTA` y `'SUNDAY' as EWeekDay`. Verificar que `tsc --noEmit` ya no reporta errores en ese archivo.
- [x] 1.2 En `appointments.service.spec.ts:406`: obtener el día con `service['getWeekDay'](...)` en vez de comparar con `getDay()`. Verificar que `tsc --noEmit` termina sin errores.
- [x] 1.3 Fijar el reloj en `appointments.service.spec.ts` (`jest.useFakeTimers` solo para `Date`, `now` anterior a las fechas del archivo; `beforeAll`/`afterAll`). Verificar que los 6 tests que fallaban por "no puede ser en el pasado" pasan y que `jest.useRealTimers()` se restaura.
- [x] 1.4 Ejecutar `npm test` y registrar suites y tests. Verificar que no hay regresiones respecto de los 203 que ya pasaban y que los únicos fallos que quedan son los de #32 y #33; si hay otros, pausar y decidir.

## 2. Verificación final

- [x] 2.1 Verificar que el diff solo contiene `*.spec.ts` y que `npm run build` sigue en OK.
- [ ] 2.2 Abrir el pull request (apilado sobre #35) y verificar en Actions que las suites de Schedule y Appointments corren.

## Workflow follow-up

- Retomar #35 (tarea 6.1) para cerrar el lint de estos dos specs.
- Archivar el change `fix-weekday-specs` cuando el CI esté en verde y cerrar #34.
