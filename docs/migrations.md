# Migraciones

Cómo cambiar el schema de la base. Una migración es un archivo SQL en `prisma/migrations/<fecha>_<nombre>/migration.sql` que lleva la base de un estado al siguiente. Cada base anota qué migraciones ya aplicó, así que se aplican una sola vez y en orden.

## Comandos

| Comando | Para qué | Dónde |
|---|---|---|
| `npm run migrate:dev -- --name <nombre>` | Genera una migración a partir de los cambios de `schema.prisma` y la aplica a tu base local. | Solo en desarrollo. |
| `npm run migrate:deploy` | Aplica las migraciones pendientes. No genera migraciones ni borra datos. | Cualquier base que no sea la tuya de desarrollo. |
| `npm run migrate:check-risky` | Falla si hay una migración riesgosa que no está en la lista de revisadas. No necesita base. | Local y CI. |
| `npm run migrate:check-drift` | Falla si `schema.prisma` tiene cambios que ninguna migración cubre. Necesita una base descartable. | Local y CI. |

`migrate dev` y `migrate reset` pueden ofrecer borrar la base entera: nunca se corren fuera de desarrollo.

## Cambiar el schema, paso a paso

1. Editá `prisma/schema.prisma`.
2. Generá la migración con un nombre en kebab-case que diga qué hace:
   ```bash
   npm run migrate:dev -- --name add-owner-phone
   ```
   También regenera el cliente de Prisma.
3. Leé el `migration.sql` generado. Si Prisma dejó un bloque `Warnings:` al principio, entendé cada advertencia antes de seguir: suelen decir que el cambio falla o pierde datos si la tabla tiene filas.
4. Corré los dos controles (ver [Verificar en local](#verificar-en-local)).
5. Commiteá `schema.prisma` y la carpeta de la migración juntos, en el mismo pull request.

## Migraciones riesgosas

`migrate:check-risky` considera riesgosa una migración si:
- Prisma dejó advertencias al generarla (bloque `Warnings:`): columna obligatoria sin default, valores de enum borrados, unique nuevo, cambio de tipo;
- o borra una tabla, una columna o una primary key (`DROP TABLE`, `DROP COLUMN`, `DROP PRIMARY KEY`), aunque esté escrita a mano.

`DROP INDEX` y `DROP FOREIGN KEY` no cuentan: aparecen al recrear relaciones y no borran datos.

Si la migración es correcta, confirmala agregándola a `prisma/reviewed-migrations.json` con el motivo:

```json
{
  "20270115120000_drop-owner-fax": "La columna fax nunca se usó: está vacía en todas las bases."
}
```

La clave es el nombre de la carpeta de la migración y el motivo no puede estar vacío. La confirmación va en este archivo y no en el SQL, porque Prisma guarda un checksum de cada migración aplicada y detecta si se edita.

Si la migración no es correcta, borrá su carpeta, ajustá el schema y generala de nuevo. Por ejemplo, una columna obligatoria nueva suele necesitar un `@default`.

El control no detecta todo: un `UPDATE` que modifica datos existentes, por ejemplo, pasa sin aviso. Leer el SQL sigue siendo obligatorio.

## Verificar en local

`migrate:check-drift` borra y recrea la base que recibe en `SHADOW_DATABASE_URL` para aplicar todas las migraciones y compararlas con el schema. Por eso solo acepta bases cuyo nombre termine en `_shadow`: ni la de desarrollo ni la de test. Si la base no existe, la crea.

Usá `saluvet_shadow` en el PostgreSQL de los tests de integración:

```bash
npm run test:db:up
npm run migrate:check-risky
SHADOW_DATABASE_URL=postgresql://postgres:postgres@localhost:5433/saluvet_shadow npm run migrate:check-drift
```

En PowerShell, la última línea es:

```powershell
$env:SHADOW_DATABASE_URL = 'postgresql://postgres:postgres@localhost:5433/saluvet_shadow'; npm run migrate:check-drift
```

Si el control encuentra diferencias, muestra el SQL que falta: generá la migración con `migrate:dev`.

## Qué no hacer

- **No editar una migración que ya está en `main`.** Otras bases ya la aplicaron y no la van a volver a correr. El cambio va en una migración nueva.
- **No renombrar ni reordenar carpetas de migraciones.** El nombre es la identidad de la migración en cada base.
- **No usar `migrate dev`, `migrate reset` ni `db push` contra una base que no sea la tuya de desarrollo.**

## Fuera de esta guía

Cómo se aplican las migraciones en producción todavía no está definido: va con el despliegue (épica #26).
