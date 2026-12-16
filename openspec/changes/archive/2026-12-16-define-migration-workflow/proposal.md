# Proposal

## Why

No hay un flujo definido para crear, revisar y aplicar migraciones de Prisma (#104). El README solo menciona `prisma migrate dev`, que es para desarrollo, y nada controla que `schema.prisma` tenga su migración ni que alguien lea las advertencias de pérdida de datos que Prisma escribe en el SQL. Un cambio de schema puede llegar a `main` sin migración o con pasos que fallan con tablas que ya tienen filas, sin que nadie lo vea.

## What Changes

- Scripts de `package.json` para cada momento del flujo: crear una migración en desarrollo, aplicarlas en un entorno que no es de desarrollo y correr los dos controles nuevos.
- Control de sincronía: falla si `schema.prisma` tiene cambios que ninguna migración cubre. Corre en el job de integración del CI, que ya tiene MySQL.
- Control de migraciones riesgosas: falla si una migración tiene advertencias de Prisma o borra tablas, columnas o primary keys, salvo que figure en una lista de migraciones revisadas, con un motivo. Corre en el job de validación, sin base de datos.
- Las tres migraciones existentes que Prisma marcó con advertencias entran a la lista como revisadas: ya están aplicadas y no se pueden cambiar.
- Documentación del flujo: cuándo usar cada comando, que una migración mergeada no se edita y cómo confirmar una migración riesgosa.
- Regla para agentes en `AGENTS.md`: preguntar antes de generar una migración riesgosa, y no agregarla a la lista de revisadas sin el OK del usuario. Así el aviso llega antes de escribir la migración, no recién cuando falla el CI.

Validado al proponer: hoy `schema.prisma` y las migraciones coinciden (`prisma migrate diff` sin diferencias).

Fuera de alcance:
- aplicar las migraciones en producción, como paso del despliegue o al arrancar la app: va con el área Despliegue de la épica #26 (`add-deploy-pipeline`);
- la regla de migraciones en dos pasos (expand/contract) para no cortar el servicio;
- actualizar Prisma de versión.

## Capabilities

### New Capabilities
- `database-migrations`: cómo se crean, revisan y aplican las migraciones del schema, y qué controles las protegen.

### Modified Capabilities
- `ci-pipeline`: requirement nuevo para correr los dos controles de migraciones en el pipeline.
- `agent-guide`: el requirement "Límites explícitos" suma las migraciones riesgosas y la lista de revisadas.

## Impact

- `package.json`: scripts nuevos.
- `scripts/`: carpeta nueva con el control de migraciones riesgosas, y su test unitario.
- `prisma/`: archivo nuevo con la lista de migraciones revisadas. Las migraciones existentes no cambian.
- `.github/workflows/ci.yml`: un paso nuevo en cada job.
- `README.md` y `docs/`: el flujo documentado.
- `AGENTS.md`: el comando de control en "Validar un cambio", la regla en "Límites" y la guía en "Referencias".
- Sin cambios de API, de schema ni de dependencias.
