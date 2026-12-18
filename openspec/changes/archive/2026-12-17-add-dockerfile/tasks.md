# Tasks

## 1. Contexto de build

- [x] 1.1 Crear `.dockerignore` con `node_modules`, `dist`, `generated`, `.env` (y variantes `.env.*` excepto `.env.example`), `.git`, `.vscode`, `.claude`, `docs`, `openspec`, `test` y `*.md` de la raíz que no hagan falta. Verificar que `.env`, `node_modules`, `dist` y `generated` no aparecen en el contexto de un build.

## 2. Dockerfile

- [x] 2.1 Crear el `Dockerfile` multi-stage: stage `build` (`npm ci`, `npx prisma generate`, `npm run build`) y stage `runtime` (`npm ci --omit=dev`, copia de `dist/` y `generated/`, `USER node`, `CMD ["node", "dist/main"]`). Verificar que `docker build -t saluvet-backend .` termina con éxito en un clon sin `dist/` ni `generated/`.
- [x] 2.2 Documentar en comentarios del `Dockerfile` por qué multi-stage, por qué `prisma generate` en el build, por qué `node:24-slim` y por qué `USER node`. Verificar que cada decisión de `design.md` tiene su comentario.
- [x] 2.3 Verificar la imagen: sin dev deps instaladas, proceso corriendo como `node` y sin `.env` en las capas (`docker run --rm saluvet-backend whoami`, `docker history` y listado de `node_modules`).

## 3. Verificación con base real

- [x] 3.1 Levantar un Postgres local, aplicar las migraciones con `npm run migrate:deploy` y correr el container con `docker run` pasando las variables de entorno. Verificar que arranca y que `GET /docs` responde 200 en el puerto indicado por `PORT`.
- [x] 3.2 Correr el container sin `JWT_SECRET` y verificar que no arranca y que el error nombra la variable faltante.

## 4. Documentación

- [x] 4.1 Agregar al `README.md` una sección corta para construir y correr la imagen, con las variables obligatorias y la aclaración de que las migraciones no corren al arrancar. Verificar que los comandos documentados funcionan tal como están escritos.
- [x] 4.2 Registrar el avance en `docs/product/bitacora.md` si corresponde a una historia, y confirmar que `npm run lint:check`, `npm run build` y `npm test` siguen en verde.

## Workflow follow-up

- Revisar el cambio antes de commitear.
- Abrir el PR con `CHORE` en el título; el criterio de cierre del ticket #111 es cambio archivado y CI en verde.
- Archivar el cambio después del merge y verificar que el ticket quedó cerrado.
