# Tasks

## 1. Redactar `docs/architecture.md`

- [ ] 1.1 Escribir la estructura actual (carpetas de primer nivel, qué no se edita a mano) y el recorrido de un request según `configure-app.ts` y los guards. Verificar que cada componente nombrado existe con `grep`.
- [ ] 1.2 Escribir la estructura objetivo por módulo (carpetas obligatorias y opcionales, nombres kebab-case con sufijo por rol, enums de Prisma) y los principios de dependencias, con un árbol de ejemplo. Verificar contra los scenarios de "Estructura objetivo por módulo" y "Dirección de las dependencias".
- [ ] 1.3 Escribir las decisiones en formato contexto / decisión / consecuencias (NestJS, Prisma, MySQL, envelope por interceptor, mappers como funciones puras, estructura objetivo), con la marca **inferida** en las no confirmadas. Verificar que ninguna decisión inferida aparezca como confirmada.
- [ ] 1.4 Escribir las brechas con archivo y línea: mappers en `common`, `dto/`, nombres camelCase, `PrismaService` en 9 módulos, seed en `common/seeds`, `interfaces/`, envelope sin Swagger. Indicar el ticket que propone corregir cada una. Verificar cada ruta y línea con `grep -n`.

## 2. Enlazar desde `AGENTS.md`

- [ ] 2.1 Reducir "Carpetas" a un resumen y agregar en Referencias el enlace a `docs/architecture.md` con "leer antes de crear un módulo o cambiar la estructura". Verificar `wc -l AGENTS.md` ≤ 100 y que el enlace de `docs/conventions.md` resuelve.

## 3. Validar

- [ ] 3.1 `openspec validate document-architecture --strict` sin errores.
- [ ] 3.2 `git diff --stat main` muestra solo `docs/`, `AGENTS.md` y `openspec/`.
- [ ] 3.3 `npm run lint:check`, `npm run build` y `npm test` en verde.

## Workflow follow-up

- Proponer los borradores de `[CHORE] restructure-module-folders`, `[BUG] add-global-prisma-module` y la mejora del envelope; crearlos solo con "creá".
- Agregar #53 a la checklist de la épica #26 (con "creá").
- Archivar el cambio después del merge y verificar que #53 quedó cerrado.
