# Tasks

## 1. Módulo global de Prisma

- [x] 1.1 Crear `src/config/prisma/prisma.module.ts` con `@Global()`, que declare y exporte `PrismaService`. Verificar con `npm run build`.
- [x] 1.2 En `src/app.module.ts`, importar `PrismaModule` y quitar `PrismaService` de `providers` y `exports`, junto con su import si queda sin uso. Verificar con `npm run build`.
- [x] 1.3 Quitar `PrismaService` de los `providers` (y su import) de `appointments`, `clinical-services`, `medical-records`, `owners`, `pets`, `schedule` y `users`. Verificar que `grep -rn "PrismaService" src --include=*.module.ts` solo muestra `prisma.module.ts`, y que `npm run build` y `npm test` pasan sin tocar los specs unitarios.

## 2. Test de instancia única

- [x] 2.1 Crear `test/integration/prisma-instance.int-spec.ts`: con `createTestApp()`, juntar desde `ModulesContainer` las instancias registradas con el token `PrismaService`, exigir que sean exactamente 1 y que sea la misma que devuelve `app.get(PrismaService)`. Verificar que pasa con `npm run test:integration`.
- [x] 2.2 Probar el sensor: volver a agregar temporalmente `PrismaService` a los `providers` de `pets.module.ts`, confirmar que el test de 2.1 falla y revertirlo. Verificar que `git diff src/modules` no lo deja.

## 3. Documentación

- [x] 3.1 En `docs/architecture.md`, sección "Dirección de las dependencias", agregar la regla: `PrismaService` solo se declara en `PrismaModule`, que es global; los módulos lo inyectan sin declararlo ni importarlo. Verificar leyendo la sección.
- [x] 3.2 Quitar la fila de `PrismaService` de la tabla de Brechas. Verificar que `grep -n "add-global-prisma-module" docs/architecture.md` no muestra nada, y actualizar la cita `src/app.module.ts:75` de la brecha del seed, que pasa a la línea 74.

## 4. Validar

- [x] 4.1 `openspec validate add-global-prisma-module --strict`.
- [x] 4.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test`, y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #68 quedó cerrado.
- Corregir el conteo del ticket #68 (8 instancias, no 9) si el usuario lo pide.
- Sugerencia aparte (sin crear ticket): quitar `ConfigService` de los `providers` de `schedule.module.ts`, porque `ConfigModule` ya es global.
