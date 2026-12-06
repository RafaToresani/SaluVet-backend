# Tasks

Línea base: `tsc --noEmit` = 12 errores (2 archivos) · `test` = 203 pasan / 3 fallan / 5 suites fallan (2 sin compilar).

## 1. Schedule y Appointments

- [x] 1.1 En `schedule-config.service.spec.ts`: `MONDAY`/`TUESDAY` → `LUNES`/`MARTES`, `EUserRole.ADMIN` → `RECEPCIONISTA` y `'SUNDAY' as EWeekDay`. Verificar que `tsc --noEmit` ya no reporta errores en ese archivo.
- [x] 1.2 En `appointments.service.spec.ts:406`: obtener el día con `service['getWeekDay'](...)` en vez de comparar con `getDay()`. Verificar que `tsc --noEmit` termina sin errores.
- [ ] 1.3 Ejecutar `npm test` y registrar qué suites arrancan y cuántos tests pasan o fallan. Verificar que no hay regresiones respecto de los 203 que ya pasaban; si aparecen fallos que no son de enums o tipos, pausar y decidir antes de seguir.

## 2. Verificación final

- [ ] 2.1 Verificar que el diff solo contiene `*.spec.ts` y que `npm run build` sigue en OK.
- [ ] 2.2 Abrir el pull request (apilado sobre #35) y verificar en Actions que las suites de Schedule y Appointments corren.

## Workflow follow-up

- Retomar #35 (tarea 6.1) para cerrar el lint de estos dos specs.
- Archivar el change `fix-weekday-specs` cuando el CI esté en verde y cerrar #34.
