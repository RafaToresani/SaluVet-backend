# Design

## Context

`eslint.config.mjs` usa flat config con `typescript-eslint` y Prettier, y solo carga el plugin `eslint-plugin-prettier`. `lint:check` revisa `{src,apps,libs,test}/**/*.ts`. `eslint.config.mjs` está en `ignores`, así que su `// @ts-check` no lo revisa el lint. Los comentarios no son nodos del AST, así que `no-restricted-syntax` no los ve. Hoy no hay ninguna directiva `eslint-disable` ni `@ts-*` en `src/` ni en `test/`.

## Goals / Non-Goals

**Goals:**
- Un solo lugar que define qué cuenta como comentario permitido.
- La limpieza deja los specs igual de legibles: la información útil pasa a nombres.

**Non-Goals:**
- Publicar la regla como paquete o reutilizarla en otros repos.
- Revisar archivos fuera de `lint:check` (`prisma/`, scripts, configs `.mjs`/`.js`).

## Decisions

### Regla local definida dentro de `eslint.config.mjs`
Un objeto plugin inline (`plugins: { local: { rules: { 'no-comments': ... } } }`) con la regla `local/no-comments` en `error`. En el visitor `Program`, recorre `context.sourceCode.getAllComments()` y reporta cada comentario que no sea una directiva permitida.
- Alternativa: `eslint-plugin-no-comments`. Se descartó por decisión del usuario: suma una dependencia chica y poco mantenida, y su forma de exceptuar directivas es menos clara.
- Alternativa: un archivo aparte (`eslint-rules/no-comments.mjs`). Se descartó porque la regla tiene unas 15 líneas y un archivo más no aporta nada. Si crece, se extrae.

### Directivas permitidas: una lista explícita
Se exceptúa un comentario cuyo texto, sin espacios al inicio, empieza con `eslint-disable`, `eslint-enable`, `@ts-expect-error` o es un `/// <reference`. `@ts-ignore` no entra: si alguna vez hace falta, se prefiere `@ts-expect-error`, que falla cuando deja de ser necesario. Las directivas `eslint-disable` siguen sujetas a "Sin silenciadores" de `lint-compliance`.

### Usar la regla como inventario
Primero se activa la regla y después se limpia con la salida de `npm run lint:check` como lista de trabajo. Así el grep del análisis inicial no tiene que ser exhaustivo: el lint encuentra todos los casos, incluidos los multilínea y los que el grep no vio.

### Reemplazar por nombres, no solo borrar
- Las horas en minutos de los specs (`600 // 10:00`) pasan a constantes con nombre al inicio del spec (`TEN_AM = 10 * 60`), o a un helper `minutes(h, m)` si se repite en muchos lugares.
- El comentario que explica el congelamiento de `Date` en `appointments.service.spec.ts:27` pasa a un helper o constante cuyo nombre lo diga (p. ej. `FROZEN_NOW_BEFORE_ALL_TEST_DATES`).
- Los comentarios que describen pasos de un test (`// Mock ...`, `// Llamar al método...`) se borran: la estructura arrange/act/assert y los nombres de los mocks ya lo dicen.
- Los JSDoc de `test/integration/` se borran si el nombre de la función alcanza (`assertTestDatabase`, `resetDatabase`). Si no, se renombra la función.
- El array de días en `appointments.service.ts:483-489` ya está ordenado por `getDay()`; los índices `// 0`…`// 6` se borran.

### Formato
Borrar un comentario al final de una línea puede cambiar cómo Prettier parte la línea. Se corre `npx prettier --write` solo sobre los archivos tocados, nunca `npm run lint`, que aplica fixes a todo.

### Commits
1. La regla en `eslint.config.mjs` junto con la limpieza de `src/`.
2. La limpieza de los specs y de `test/integration/`.
3. `docs/conventions.md`.

El commit 1 deja el lint en rojo hasta el 2. Es aceptable porque la rama se mergea entera; el CI se mira sobre el último commit.

## Risks / Trade-offs

- [Un renombre en un spec cambia lo que el test verifica] → Solo se renombra y se extraen constantes con el mismo valor. `npm test` debe dar el mismo número de tests que antes, todos en verde.
- [La regla bloquea un comentario legítimo futuro, p. ej. una licencia o un `@ts-expect-error` en otro formato] → La lista de excepciones vive en un solo lugar y ampliarla es un cambio de una línea, revisable en el PR.
- [Se pierde el código de `register` comentado] → Queda en el historial de git; reactivarlo es un ticket aparte.
