# Tasks

## 1. Redactar la referencia

- [x] 1.1 Crear `docs/conventions.md` con las reglas prohibidas (`any`, magic strings, `!`, comentarios), barrels e imports, y una línea por regla que diga si el lint la hace cumplir.
- [x] 1.2 Citar en cada regla un ejemplo real y las excepciones (los 3 `any`, los literales de infraestructura, mensajes y defaults repetidos, comentarios).
- [x] 1.3 Verificar que cada ruta y línea citada existe (`grep`), y que no hay cambios en `src/` ni `eslint.config.mjs` (`git diff --stat main`).

## 2. Enlazar desde AGENTS.md

- [x] 2.1 Agregar en Referencias el enlace Markdown a `docs/conventions.md` con "leer cuando...", sin repetir reglas.
- [x] 2.2 Verificar `wc -l AGENTS.md` ≤ 100.

## 3. Validar

- [x] 3.1 `openspec validate define-code-conventions`.
- [x] 3.2 `npm run lint:check`, `npm run build`, `npm test`.
