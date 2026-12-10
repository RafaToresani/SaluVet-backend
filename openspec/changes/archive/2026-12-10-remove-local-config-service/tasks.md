# Tasks

## 1. Quitar el ConfigService local

- [x] 1.1 En `src/modules/schedule/schedule.module.ts`, quitar `ConfigService` de `providers` y su import. Verificar que `grep -rnE "providers:.*\bConfigService\b" src/modules` no muestra nada, y que `npm run build` y `npm test` pasan sin tocar los specs unitarios.

## 2. Test generalizado de providers globales

- [x] 2.1 Renombrar con `git mv` `test/integration/prisma-instance.int-spec.ts` a `global-providers.int-spec.ts`. Extraer el helper `collectInstances(app, token)` y cubrir `PrismaService` y `ConfigService` con `it.each`: una sola instancia por token, que sea la misma que devuelve `app.get(token)`. Verificar que pasa con `npm run test:integration`.
- [x] 2.2 Probar el sensor: volver a agregar temporalmente `ConfigService` a los `providers` de `schedule.module.ts`, confirmar que falla solo el caso de `ConfigService` y revertirlo. Verificar que `git diff src/modules` solo muestra el cambio de 1.1.

## 3. Documentación

- [x] 3.1 En `docs/architecture.md`, sección "Dirección de las dependencias", generalizar el ítem de `PrismaService` a los providers de módulos globales (`ConfigService` y `PrismaService`). Verificar que `grep -n "ConfigService" docs/architecture.md` muestra la regla.

## 4. Validar

- [x] 4.1 `openspec validate remove-local-config-service --strict`.
- [x] 4.2 Pasos del CI: `npm run lint:check`, `npm run build`, `npm test`, y `npm run test:db:up` → `npm run test:integration` → `npm run test:db:down`.

## Workflow follow-up

- Archivar el cambio después del merge y verificar que el #72 quedó cerrado.
- Sugerencia aparte (sin crear ticket): quitar los `imports: [ConfigModule]` redundantes de `auth.module.ts`.
