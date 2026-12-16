# Design

## Context

- Prisma 6 con MySQL. Hay 13 migraciones en `prisma/migrations/` y `package.json` no tiene scripts de migración.
- El CI tiene dos jobs: `validate` (lint, build, tests unitarios, sin base) e `integration` (MySQL 8.4 como servicio; `test/integration/global-setup.ts` corre `prisma migrate deploy` antes de los tests).
- Tres migraciones ya traen el bloque `Warnings:` que Prisma escribe cuando detecta riesgo de pérdida de datos o de fallo con datos: `20250719154216_add_schedule_config` (borra valores de un enum), `20250719163554_fix_id_to_uuid` (cambia primary keys y agrega una columna obligatoria) y `20250721160437_add_total_price_on_appointment` (columna obligatoria sin default).
- Precedente de script con test: `.claude/hooks/block-push.js` es JavaScript plano y lo prueba `test/hooks/block-push.spec.ts` corriéndolo con `spawnSync`; `test/hooks` está en los `roots` de Jest.
- El lint solo cubre `{src,apps,libs,test}/**/*.ts`.

## Goals / Non-Goals

**Goals:**
- Que los dos controles corran igual en local y en el CI, con un solo comando cada uno.
- Que confirmar una migración riesgosa sea un cambio visible en el pull request, con su motivo.

**Non-Goals:**
- Analizar el SQL a fondo. El control se apoya en las advertencias de Prisma y en un puñado de patrones; no reemplaza leer la migración.
- Bloquear la edición de migraciones ya integradas con un control automático: queda como regla documentada.

## Decisions

### 1. Comandos con prefijo `migrate:`
- `migrate:dev` → `prisma migrate dev`. Se le pasa el nombre: `npm run migrate:dev -- --name add-phone`.
- `migrate:deploy` → `prisma migrate deploy`.
- `migrate:check-risky` → control de migraciones riesgosas.
- `migrate:check-drift` → control de schema cubierto por las migraciones.

Alternativa descartada: prefijo `db:`, que choca con `test:db:up` y `test:db:down`, que levantan un contenedor y no tocan migraciones.

### 2. La confirmación vive en `prisma/reviewed-migrations.json`
Un objeto JSON: clave = nombre de la carpeta de la migración, valor = motivo.

```json
{
  "20250721160437_add_total_price_on_appointment": "Aplicada con la tabla vacía, antes de tener datos reales."
}
```

Alternativas descartadas:
- **Comentario dentro de `migration.sql`.** Prisma guarda un checksum de cada migración aplicada. Si se edita el archivo, `migrate dev` lo detecta como migración modificada y ofrece resetear la base local. Además, las tres migraciones existentes no se pueden tocar.
- **Label en el pull request.** Solo existe en GitHub: no sirve en local ni en el push a `main`, y no deja el motivo en el repositorio.
- **Archivo dentro de la carpeta de la migración.** Prisma espera solo `migration.sql` en esas carpetas; no vale la pena arriesgarse a que lo interprete o lo rechace.

El archivo va en `prisma/` y no en `prisma/migrations/`, que es de Prisma.

### 3. El control de riesgo revisa todas las migraciones, no solo las del pull request
Se recorren todas las carpetas en cada corrida, y las tres existentes entran a la lista como baseline. Así el control da el mismo resultado en local, en un pull request y en un push, sin depender del historial de git ni de la rama base.

Alternativa descartada: comparar contra la rama base con `git diff`. Necesita `fetch-depth: 0` en el checkout, cambia según el evento del CI y no funciona igual en local.

### 4. Qué cuenta como riesgoso
Sin distinguir mayúsculas:
- el bloque `Warnings:` que Prisma escribe al inicio del SQL: cubre columnas obligatorias sin default, valores de enum borrados, uniques nuevos y cambios de tipo;
- `DROP TABLE`, `DROP COLUMN` y `DROP PRIMARY KEY`, para migraciones escritas o editadas a mano (`migrate dev --create-only`), que no traen advertencias.

`DROP INDEX` y `DROP FOREIGN KEY` no cuentan: aparecen en migraciones normales al recrear una relación y no borran datos.

### 5. Scripts en `scripts/`, en JavaScript plano
`scripts/check-risky-migrations.js` y `scripts/check-schema-drift.js` corren con `node`, sin compilar y sin dependencias nuevas, igual que el hook de push. El control de riesgo recibe por argumento la carpeta de migraciones y la lista (por defecto, las del repositorio), para que el test use carpetas temporales.

El test va en `test/scripts/check-risky-migrations.spec.ts` y se suma `<rootDir>/../test/scripts` a los `roots` de Jest, como `test/hooks`. Así lo corre `npm test`, sin base.

Alternativa descartada: TypeScript con `ts-node`. Suma tiempo de arranque y configuración para dos scripts cortos.

### 6. El control de drift usa `prisma migrate diff` y una base descartable
`prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url <url> --exit-code` devuelve 2 si hay diferencias. Prisma aplica todas las migraciones en la base que se le pasa para compararlas con el schema. Esa base tiene que existir, y queda con las tablas pero sin `_prisma_migrations`: un `migrate deploy` posterior sobre ella falla con P3005 ("la base no está vacía").

Por eso el control usa una base propia, `saluvet_shadow`, en el mismo MySQL de test, y no `saluvet_test`. Se descubrió al implementar: con `saluvet_test`, los tests de integración que corren después en el CI fallaban.

El script:
- lee la URL de `SHADOW_DATABASE_URL`. Una variable se expande igual en Windows y en Linux desde Node, no desde un script de `npm`;
- se niega a correr si falta la variable o si el nombre de la base no termina en `_shadow`. Así no borra la base de desarrollo por error y tampoco la de test;
- prepara la base con `prisma migrate reset --force --skip-seed --skip-generate`, con `DATABASE_URL` apuntando a ella: la crea si no existe y la deja consistente aunque una corrida anterior la haya dejado sucia;
- traduce la salida 2 en un mensaje que dice que falta una migración, con qué comando crearla y el SQL que falta.

Alternativas descartadas para crear la base:
- **`prisma db execute` con `CREATE DATABASE`.** Necesita conectarse a una base existente, y Prisma rechaza las del sistema (`mysql`, `information_schema`) y la URL sin base.
- **Crearla desde la infraestructura** (script de inicio en `docker-compose.test.yml` y un paso en el CI). Hay que mantener lo mismo en dos lugares.
- **`migrate deploy` en vez de `reset`.** Crea la base, pero falla en la segunda corrida por P3005.

En el CI, `SHADOW_DATABASE_URL` apunta a `saluvet_shadow` en el servicio MySQL del job de integración. En local se usa el MySQL de test de Docker (`npm run test:db:up`) con la misma URL.

### 7. Ubicación en el pipeline
- `validate`: `npm run migrate:check-risky` justo después de `npm ci`. No necesita el cliente de Prisma y falla rápido.
- `integration`: `npm run migrate:check-drift` después de `prisma generate` y antes de los tests de integración.

### 8. Documentación
Un archivo nuevo, `docs/migrations.md`, con el flujo: crear, revisar, confirmar si es riesgosa, verificar en local y qué no hacer (editar una migración integrada, usar `migrate dev` o `migrate reset` fuera de desarrollo). El paso 3 del README pasa a `npm run migrate:dev` y enlaza a la guía. En `AGENTS.md`:
- `migrate:check-risky` se suma a "Validar un cambio", porque es parte del CI;
- "Límites" suma la regla de preguntar antes de generar una migración riesgosa y de no agregarla a la lista de revisadas sin OK;
- la guía se suma a "Referencias".

### 9. La regla para agentes va en `AGENTS.md`, no solo en la guía
Tomada del "Ask before" del monorepo `code-back-e2e-monorepo`, que la tiene en una skill de persistencia. Acá va en "Límites" de `AGENTS.md`, porque es lo que el agente lee siempre; `docs/migrations.md` se lee solo si el agente sabe que tiene que buscarla. El control del CI sigue siendo la red: la regla adelanta el aviso al momento de decidir el cambio de schema.

La definición de "riesgosa" de la regla es más amplia que la del control: incluye renombrar columnas y modificar datos existentes, que el control no siempre detecta. La regla depende del criterio del agente; el control, de patrones en el SQL.

`AGENTS.md` tiene hoy 89 líneas y la spec `agent-guide` fija un máximo de 100: los tres agregados tienen que entrar en una línea cada uno.

## Risks / Trade-offs

- [Falsas alarmas: un `DROP COLUMN` intencional y seguro hace fallar el CI] → Es el comportamiento buscado. Se resuelve agregando la migración a la lista, con el motivo.
- [La lista se vuelve una formalidad y se agregan entradas sin leer la migración] → El motivo es obligatorio y queda en el diff del pull request, donde lo ve quien revisa.
- [Una migración riesgosa escrita a mano que no usa ninguno de los patrones, como un `UPDATE` masivo] → El control no lo detecta. Se acepta: el objetivo es atajar los casos comunes, y la guía pide leer cada migración.
- [Alguien corre `migrate:check-drift` contra la base de desarrollo o la de test] → El script rechaza nombres de base que no terminan en `_shadow`.
- [El usuario de la URL no tiene permiso para crear bases] → `migrate reset` falla y el script lo informa. En el CI y en el MySQL de test se usa `root`.
- [`prisma migrate diff` cambia de flags en una versión mayor] → Actualizar Prisma está fuera de alcance. Si un upgrade rompe el script, el CI lo muestra en rojo.

## Migration Plan

No hay despliegue ni datos que migrar. El cambio solo agrega scripts, un archivo de lista, pasos al CI y documentación. Para volver atrás alcanza con revertir el commit.
