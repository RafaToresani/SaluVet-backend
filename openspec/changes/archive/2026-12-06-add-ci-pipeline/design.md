# Design

## Context

Estado verificado en local (Node v24, Windows con `core.autocrlf=true`, sin `.gitattributes`):

- `prisma generate` y `build`: OK.
- `eslint` sin `--fix`: ~7900 errores. La gran mayoría es `prettier/prettier` por CRLF. El resto son errores reales (`no-unsafe-*`, `no-unused-vars`) en `src/common/*` y `src/app.module.ts`.
- `jest`: 5 suites fallan (3 tests y 2 suites que no compilan).
- `generated/prisma` está en `.gitignore`: hay que generarlo en el runner.
- Los tests unitarios mockean Prisma; no necesitan MySQL. El e2e (`test/app.e2e-spec.ts`) queda fuera.
- Ramas principales del repo: `main` y `develop`.

Motivación y alcance: ver `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Un único workflow simple, que falle fuerte y rápido.
- Resultado de lint idéntico en Windows y Linux.

**Non-Goals:**
- Matrix de versiones de Node (ver #36), cobertura, deploy, e2e, cache avanzado.
- Resolver los fallos actuales de lint y tests (#32 a #35).

## Decisions

1. **Un job, pasos secuenciales.** `checkout` → `setup-node` (Node 22, `cache: npm`) → `npm ci` → `npx prisma generate` → `npm run lint:check` → `npm run build` → `npm test`. Un solo job basta para este tamaño y evita reinstalar dependencias por job. *Alternativa:* un job por paso, en paralelo; da más visibilidad por paso pero repite `npm ci` y `prisma generate` tres veces. Se puede separar más adelante.
2. **Node 22.** LTS y coincide con `@types/node ^22`. Local corre Node 24; la decisión de fondo queda en #36.
3. **Orden: lint antes que build y test.** Es el paso más rápido y corta primero. Como el lint con `projectService` necesita el cliente de Prisma para tipar, `prisma generate` va antes.
4. **`lint:check` = mismo comando que `lint` sin `--fix`.** Mismos globs `{src,apps,libs,test}/**/*.ts`. `lint` no cambia, para no romper el flujo local.
5. **`.gitattributes` con `* text=auto eol=lf`.** Fija LF en el repo y en el working tree, sea cual sea `core.autocrlf`. *Alternativa:* `endOfLine: "crlf"` en prettier; descartada porque el runner es Linux y la convención del ecosistema es LF. Hay que renormalizar (`git add --renormalize .`) y revisar que el diff solo toque line endings.
6. **Arranca en rojo, sin `continue-on-error`.** Decisión del usuario: el rojo es la señal honesta de lo que falta. Se pasa a verde al cerrar #32 a #35. No se agrega `if: always()` ni excepciones por paso.
7. **`npm test` sin DB.** No se agrega servicio MySQL ni variables de entorno; si algún spec las necesitara, se detecta en el primer run del CI.

## Risks / Trade-offs

- **El CI nace en rojo** y puede acostumbrar a ignorarlo → los tickets #32–#35 están creados y enlazados; este change no se archiva hasta verlo en verde.
- **`--renormalize` puede generar un diff grande** de solo line endings → hacerlo en un commit separado, para que el diff del workflow quede legible.
- **El lint puede comportarse distinto en Linux** (por ejemplo, rutas con `projectService`) → se confirma en el primer run del CI y se ajusta.
- **`prisma generate` sin `DATABASE_URL`**: debería funcionar, porque el generate no se conecta; si pidiera la variable, se define un valor dummy en el workflow.
