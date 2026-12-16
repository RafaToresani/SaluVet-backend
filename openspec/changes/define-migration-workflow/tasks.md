# Tasks

## 1. Comandos del flujo

- [x] 1.1 Agregar a `package.json` los scripts `migrate:dev` (`prisma migrate dev`) y `migrate:deploy` (`prisma migrate deploy`); verificar con la base de test levantada que `DATABASE_URL=<url de test> npm run migrate:deploy` aplica las 13 migraciones y que una segunda corrida termina sin cambios

## 2. Control de migraciones riesgosas

- [x] 2.1 Crear `scripts/check-risky-migrations.js` según el design (decisiones 3 a 5): recorre todas las carpetas de migraciones, detecta el bloque `Warnings:` y `DROP TABLE`, `DROP COLUMN` y `DROP PRIMARY KEY` sin distinguir mayúsculas, ignora `DROP INDEX` y `DROP FOREIGN KEY`, valida la lista (migración existente y motivo no vacío) y recibe por argumento la carpeta de migraciones y la lista
- [x] 2.2 Crear `prisma/reviewed-migrations.json` con las tres migraciones existentes que traen advertencias, cada una con su motivo; verificar que `npm run migrate:check-risky` (script nuevo en `package.json`) termina en cero sobre el repositorio y que ningún `migration.sql` cambió (`git status`)
- [x] 2.3 Crear `test/scripts/check-risky-migrations.spec.ts` y sumar `<rootDir>/../test/scripts` a los `roots` de Jest; cubrir con carpetas temporales cada scenario del requirement "Migraciones riesgosas revisadas" y de "Lista de migraciones revisadas", más `DROP FOREIGN KEY` sin reporte; verificar que `npm test` lo corre en verde

## 3. Control de schema cubierto por las migraciones

- [x] 3.1 Crear `scripts/check-schema-drift.js` según el design (decisión 6) y el script `migrate:check-drift`; verificar con el MySQL de test levantado y `SHADOW_DATABASE_URL` apuntando a `saluvet_shadow` que termina en cero, que crea la base si no existe y que una segunda corrida también pasa
- [x] 3.2 Verificar a mano los casos de error y anotar el resultado en el pull request: agregar un campo opcional a un modelo de `schema.prisma` sin migración (falla e indica `npm run migrate:dev`), correr sin `SHADOW_DATABASE_URL` (se niega) y con una URL cuya base no termina en `_shadow`, incluida `saluvet_test` (se niega sin conectarse). Revertir el campo de prueba

## 4. Pipeline

- [ ] 4.1 En `.github/workflows/ci.yml`, sumar `npm run migrate:check-risky` al job `validate` después de `npm ci`, y `npm run migrate:check-drift` al job `integration` después de `prisma generate` y antes de los tests, con `SHADOW_DATABASE_URL` igual a la `DATABASE_URL` del job; verificar que el CI del pull request pasa en verde y que los dos pasos aparecen en el log

## 5. Documentación

- [x] 5.1 Crear `docs/migrations.md` con el flujo (decisión 8): crear, revisar el SQL, confirmar una migración riesgosa en la lista, verificar en local con los dos controles, y qué no hacer; verificar que cada comando de la guía corre tal como está escrito
- [x] 5.2 Cambiar el paso 3 del `README.md` a `npm run migrate:dev` con enlace a la guía; verificar que el enlace abre el archivo correcto
- [x] 5.3 En `AGENTS.md`, sumar `npm run migrate:check-risky` a "Validar un cambio", la regla de migraciones riesgosas a "Límites" (preguntar antes de generarla y no agregarla a la lista de revisadas sin OK, según la spec `agent-guide`) y la guía a "Referencias"; verificar que el enlace abre el archivo correcto y que `AGENTS.md` sigue en 100 líneas o menos (`wc -l AGENTS.md`)

## 6. Verificación integral

- [x] 6.1 Correr `npm run lint:check`, `npm run build`, `npm test`, `npm run migrate:check-risky`, y con la base de test levantada `npm run migrate:check-drift` y `npm run test:integration`, todo en verde

## Workflow follow-up

- Archivar el cambio cuando el pull request esté mergeado y el CI en verde.
- Verificar que el ticket #104 quedó cerrado.
