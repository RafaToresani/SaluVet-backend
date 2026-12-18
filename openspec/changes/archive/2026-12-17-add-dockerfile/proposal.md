# Proposal

## Why

Render despliega containers y el proyecto no tiene forma de empaquetarse como uno (#111). Sin imagen no hay demo pública. Este cambio agrega solo la imagen: el despliegue y el pipeline van aparte, con el área Despliegue de la épica #26.

## What Changes

- Un `Dockerfile` multi-stage: un stage compila (instala todo, genera el cliente de Prisma y corre `nest build`) y otro, más chico, corre la app.
- Un `.dockerignore` que deja fuera del contexto lo que no debe entrar a la imagen: `node_modules`, `dist`, `generated`, `.env`, `.git` y las carpetas de tooling y documentación.
- La imagen corre con un usuario sin privilegios, escucha en el `PORT` que reciba y no trae ningún secreto adentro.
- La razón de elegir multi-stage queda escrita en `design.md` y en los comentarios del `Dockerfile`.

Fuera de alcance:
- correr migraciones al arrancar el container (`prisma migrate deploy` lo decide el área Despliegue);
- el servicio y el pipeline de Render;
- un `docker-compose` para desarrollo local;
- construir o publicar la imagen desde el CI.

## Capabilities

### New Capabilities
- `container-image`: el proyecto se empaqueta como una imagen de container reproducible, que arranca solo con variables de entorno.

### Modified Capabilities

## Impact

- Archivos nuevos en la raíz: `Dockerfile` y `.dockerignore`. No cambia código de `src/`, ni el schema, ni la API.
- `README.md`: una sección corta para construir y correr la imagen.
- Sin dependencias nuevas. Requiere Docker para construir y probar la imagen.
