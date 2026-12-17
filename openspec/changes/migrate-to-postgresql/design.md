# Design

## Context

- Prisma 6 con MySQL. 13 migraciones en `prisma/migrations/`; tres figuran en `prisma/reviewed-migrations.json`.
- Nada del código de `src/` depende de MySQL, salvo lo que listan las decisiones 4 y 5. El schema no usa tipos `@db.*` propios de MySQL (solo `@db.VarChar(64)`, válido en PostgreSQL), ni `Decimal` ni `Json`.
- MySQL compara texto sin distinguir mayúsculas (collation por defecto) y PostgreSQL sí. Eso afecta a `contains` en las búsquedas de dueños, mascotas y usuarios, y al índice único de `users.email`.
- Todo email de usuario entra por `UsersService`: `createUser` (también para el superadmin sembrado en `AppModule`), `updateUser`, `findByEmail` (usado por el login) y el filtro de `getUsers`.
- `test/integration/global-setup.ts` corre `prisma migrate deploy`; `check-schema-drift.js` usa `migrate reset` y `migrate diff` sobre una base `_shadow`. Ambos son agnósticos al motor.
- `SELECT ... FOR UPDATE` de `appointments.service.ts` es SQL válido en PostgreSQL.

## Goals / Non-Goals

**Goals:**
- Que la aplicación y los tests se comporten igual que con MySQL, salvo el motor.
- Un solo punto donde se normaliza el email.

**Non-Goals:**
- Migrar datos: no hay.
- Optimizar índices para búsquedas con `ILIKE`. El volumen no lo justifica.

## Decisions

### 1. Una migración inicial nueva en lugar de convertir las 13
Se borra `prisma/migrations/` (menos `migration_lock.toml`, que pasa a `postgresql`) y se genera una sola migración, `init_postgresql`, con `prisma migrate dev --name init_postgresql` contra una base PostgreSQL vacía.

Alternativas descartadas:
- **Traducir a mano las 13 migraciones.** Hay renombres, cambios de primary key y valores de enum borrados que solo tienen sentido contra datos MySQL ya aplicados. Es trabajo y riesgo sin beneficio: nadie necesita ese historial.
- **Mantener ambas carpetas.** Prisma admite un solo `provider` por schema.

`prisma/reviewed-migrations.json` queda como `{}`: la migración nueva es una creación desde cero, sin advertencias. El control `migrate:check-risky` debe seguir en verde con la lista vacía; si no, se ajusta.

### 2. `postgres:17-alpine` para la base de test
`docker-compose.test.yml` y el servicio del CI usan el mismo puerto de test (`3307` pasa a `5433`, para no chocar con un PostgreSQL local en el 5432), `POSTGRES_PASSWORD=postgres`, `POSTGRES_DB=saluvet_test` y `tmpfs` en `/var/lib/postgresql/data`. La variable `MYSQL_IMAGE` se reemplaza por `POSTGRES_IMAGE`. El healthcheck usa `pg_isready`.

La base `saluvet_shadow` la crea `prisma migrate reset` si no existe; el usuario `postgres` tiene permiso para hacerlo.

### 3. Validación de `DATABASE_URL`
`MYSQL_URL_PATTERN` pasa a `POSTGRES_URL_PATTERN = /^postgres(ql)?:\/\/.+/` y el mensaje a `DATABASE_URL must be a postgresql:// URL`. Se acepta también `postgres://` porque es el esquema que muchos proveedores entregan, Render incluido, y Prisma lo admite. El spec exige `postgresql://` como forma documentada; `postgres://` queda tolerado y no se prueba como requisito.

### 4. Búsquedas con `mode: 'insensitive'`
Cada condición `contains` de `owners.service.ts`, `pets.service.ts` y `users.service.ts` suma `mode: 'insensitive'`. Se aplica a todos los campos de texto de esas búsquedas, incluidos `dni` y `phone`, para no tener dos criterios en un mismo `OR`.

Alternativa descartada: columnas `citext`. Obliga a una extensión de PostgreSQL y a tipos nativos en el schema (`@db.Citext`), y no funciona en todos los proveedores gratuitos.

### 5. Email en minúscula en `UsersService`
`createUser`, `updateUser` y `findByEmail` pasan el email por `trim().toLowerCase()` antes de guardar o consultar. El filtro por email de `getUsers` se resuelve con la decisión 4. El superadmin sembrado queda cubierto porque se crea con `createUser`.

Alternativas descartadas:
- **`@Transform` en los DTO.** `register` y `login` están en el módulo de Auth y `update-user` en Users: son tres lugares, y el seed no pasa por ningún DTO.
- **Índice único funcional sobre `lower(email)`.** Prisma no lo modela en el schema y lo detectaría como drift.

No hay datos, así que no hace falta pasar a minúscula los emails existentes.

### 6. Limpieza de la base entre tests
`resetDatabase` lee las tablas de `pg_tables` (schema `public`, menos `_prisma_migrations`) y ejecuta un solo `TRUNCATE TABLE "a", "b", ... RESTART IDENTITY CASCADE`. No hace falta desactivar claves foráneas: `CASCADE` las resuelve.

## Risks / Trade-offs

- [El CI de este cambio es la única prueba real contra PostgreSQL] → Correr la suite de integración en local con Docker antes de abrir el pull request.
- [Otra diferencia de comportamiento no detectada, como el orden de los resultados sin `orderBy`] → Los tests de integración cubren los flujos principales; si aparece algo, se anota como ticket aparte y no se ajusta acá.
- [Los tests unitarios de búsqueda verifican el `where` exacto y fallan al sumar `mode`] → Se actualizan junto con el código, en la misma tarea.
- [`DATABASE_URL` de desarrollo que alguien tenga en `mysql://`] → La app se niega a arrancar con un mensaje que nombra la variable. Se documenta en el README.

## Migration Plan

1. Cambiar el schema y regenerar la migración inicial contra una base vacía.
2. Cada desarrollador crea una base PostgreSQL local vacía y actualiza su `.env`. La base MySQL local se descarta.
3. Para Render: usar `postgresql://` de su base; la migración se aplica con `npm run migrate:deploy`. El despliegue en sí va con el área Despliegue de la épica #26.

Rollback: volver a la rama anterior y a la base MySQL. No hay datos que revertir.
