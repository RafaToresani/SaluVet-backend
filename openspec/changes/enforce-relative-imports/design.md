# Design

## Context

`tsconfig.json` declara `baseUrl: "./"` y `paths` para `src/*` y `test/*`. `generated/prisma` no está en `paths`: resuelve solo por `baseUrl`. Al compilar, Nest CLI reescribe los aliases a rutas relativas (en `dist/` aparece `require("../../../generated/prisma/index.js")`), así que hoy el runtime funciona solo gracias a ese paso. En Jest, la config de `package.json` mapea los tres aliases con `moduleNameMapper` y `test/jest-integration.json` mapea `src/` y `generated/`. El script `test:debug` carga `tsconfig-paths/register`, que sin `paths` no hace nada y no rompe nada.

## Goals / Non-Goals

**Goals:**
- Una sola forma de importar código del repo: la ruta relativa.
- Que el lint y el compilador rechacen un alias nuevo.

**Non-Goals:**
- Introducir aliases con otro formato (`@app/...`) o barrels (#60).
- Mover archivos o cambiar la ubicación de `generated/`.

## Decisions

### Migrar con un script, no a mano
Un script de Node descartable, en el scratchpad y fuera del repo, recorre los `.ts` de `src/` y `test/`. Para cada especificador que empieza con `src/`, `test/` o `generated/`, calcula `path.relative(dirname(archivo), raízDelRepo/especificador)`, normaliza a `/` y agrega `./` si la ruta no empieza con `.`. Solo toca strings en `from '...'` (y `import('...')` / `jest.mock('...')`, si aparecen). Después se corre `npx prettier --write` sobre los archivos tocados, porque una ruta más larga puede cambiar cómo se parte la línea y el orden de los imports no cambia.
- Alternativa: "organize imports" del IDE con `importModuleSpecifier: relative`. Se descartó porque no es reproducible desde la terminal y puede reordenar imports.

### `no-restricted-imports` base con `patterns`
`'no-restricted-imports': ['error', { patterns: [{ regex: '^(src|test|generated)/', message: ... }] }]`. La regla base de ESLint cubre `import`, `import type` y `export ... from`, y no necesita información de tipos. `regex` evita la ambigüedad de los globs con un paquete que se llame igual que una carpeta.
- Alternativa: `@typescript-eslint/no-restricted-imports`. Solo hace falta para excepciones con `allowTypeImports`, que acá no se quieren.

### Quitar `baseUrl` y `paths`
Sin `baseUrl`, `tsc` falla ante `import 'src/...'` con "Cannot find module". Es una segunda red además del lint, y elimina la dependencia de la reescritura de Nest CLI. Se quitan también los `moduleNameMapper` de los aliases, para que Jest tampoco los acepte.

### Commits
1. La migración de imports (script + prettier), con la config sin tocar: build y tests deben seguir verdes con los aliases todavía disponibles.
2. La regla de lint y la limpieza de `tsconfig.json` y de las configs de Jest.
3. `docs/conventions.md`.

## Risks / Trade-offs

- [El script reescribe un string que no es un import] → Solo toca especificadores de `from`, `import()` y `jest.mock()` con esos prefijos. El diff se revisa con `git diff --stat` y con un grep de rutas no relativas que deben quedar en cero.
- [Una ruta relativa queda mal calculada] → `npm run build`, `npm test` y los tests de integración la detectan. Al compilar, `dist/` debe tener los mismos `require` relativos que antes.
- [Las rutas largas (`../../../../test/mocks/...`) son menos legibles] → Es el trade-off aceptado de la convención. Los barrels de #60 lo pueden mejorar.
- [El IDE propone autoimports con alias] → Sin `baseUrl` y `paths`, el language service de TypeScript ya no los ofrece.
