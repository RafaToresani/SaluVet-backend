# Design

## Context

Motivación en `proposal.md`; requisitos en `specs/container-image/spec.md`. Lo que condiciona la imagen, verificado en el repo:

- Node 24 (`.nvmrc`, `engines: >=24 <25`).
- `prisma` y `@nestjs/cli` están en `devDependencies`, y el build los necesita. `@prisma/client` está en `dependencies`.
- El cliente de Prisma se genera en `generated/prisma` (`output` del schema). Está en `.gitignore`, y `src/` lo importa, así que sin generarlo no compila.
- `nest build` compila a `dist/` y copia los seeds de `clinical-services` (`nest-cli.json`). El arranque es `node dist/main`.
- `env.validation.ts` exige `DATABASE_URL` (`postgresql://`), `JWT_SECRET`, `JWT_EXPIRES_IN`, `VERSION` y los `SUPERADMIN_*`. `PORT` es opcional.
- El cliente de Prisma incluye un query engine binario que depende del sistema operativo.

## Goals / Non-Goals

**Goals:**
- Una imagen que Render pueda construir y correr sin pasos manuales.
- Que la decisión de cómo se arma la imagen quede explicada junto al código.

**Non-Goals:**
- Optimizar el tamaño al máximo (imágenes distroless, `prisma` bundleado, etc.). Se busca una imagen razonable, no la mínima posible.
- Resolver migraciones, healthchecks de plataforma o la publicación de la imagen.

## Decisions

### 1. Multi-stage en lugar de single-stage

Se usan dos stages: `build` compila y `runtime` ejecuta.

**Por qué:**
- **Imagen final sin dev deps.** Compilar necesita TypeScript, el CLI de Nest y `prisma`, que son varios cientos de MB. Ejecutar no los necesita. Con single-stage viajan igual a producción: más tamaño, más tiempo de pull y más superficie para vulnerabilidades en paquetes que nunca se ejecutan.
- **Build y runtime tienen necesidades distintas.** Separarlos deja a cada stage con solo lo suyo. Lo que se instala o se copia en uno no contamina al otro.
- **Mejor uso del caché de capas.** Se copian primero `package.json` y `package-lock.json` y se corre `npm ci`. Esa capa solo se invalida cuando cambian las dependencias, no en cada cambio de código.
- **Nada de herramientas de build en producción.** El código fuente `.ts`, los tests y la configuración de compilación no llegan a la imagen final.

**Alternativa descartada: single-stage.** Es más corta y más fácil de leer, y para una demo alcanzaría. Se descarta porque el costo de multi-stage es de unas pocas líneas más, mientras que arreglar una imagen pesada o con dev deps después es más trabajo que hacerla bien ahora.

**Costo aceptado:** el Dockerfile es un poco más largo y hay que entender qué se copia entre stages. Se mitiga con comentarios que explican cada stage.

### 2. `prisma generate` dentro del build, en Linux

`generated/prisma` no se versiona (`.gitignore`) y contiene el query engine del sistema operativo donde se generó. Un cliente generado en Windows no corre en un container Linux.

Por eso el stage `build` corre `npx prisma generate` después de `npm ci`, y el stage `runtime` copia el resultado. Así el cliente siempre se genera para el sistema de la imagen y coincide con el schema versionado.

Además, `generated/` va al `.dockerignore`. Sin eso, el `COPY` del código podría traer encima el cliente de Windows que esté en disco y pisar el generado en Linux.

**Alternativa descartada: versionar `generated/prisma`.** Mete código generado y específico de plataforma en git, genera conflictos y puede quedar desfasado del schema.

### 3. Dependencias de producción en el stage final

El stage `runtime` hace `npm ci --omit=dev` por su cuenta y copia `dist/` y `generated/` desde `build`. No copia el `node_modules` de `build`, que trae las dev deps.

**Por qué:** copiar el `node_modules` de `build` y podarlo con `npm prune --omit=dev` también funciona, pero deja el resultado dependiendo de un paso de poda. Instalar desde cero en el stage final es más predecible.

**Verificado al implementar:** `@prisma/client` instalado con `--omit=dev` resuelve el cliente copiado en `generated/prisma` y el engine queda accesible: el container arranca y atiende requests contra Postgres. `prisma` y `typescript` aparecen igual en el runtime porque son peer dependencies de `@prisma/client`; no son devDependencies del proyecto (jest, eslint y el CLI de Nest no están).

### 4. Usuario sin privilegios

El stage `runtime` termina con `USER node`, que la imagen oficial de Node ya trae. Si alguien explota una vulnerabilidad de la app, no obtiene root dentro del container. Los archivos se copian con `--chown=node:node` y las dependencias se instalan ya como `node`. Un `chown -R` al final duplicaba `node_modules` en una capa nueva: la imagen pasó de 1.07 GB a 734 MB al evitarlo.

### 5. Puerto y secretos por entorno

- El `Dockerfile` no fija `PORT`. La app lee `PORT` y Render lo inyecta. Un `EXPOSE` informativo con el valor por defecto de la documentación no cambia el comportamiento.
- Ninguna variable de entorno obligatoria se define en la imagen. Un `.env` nunca entra a la imagen (`.dockerignore`), y la validación de arranque ya falla con un mensaje claro si algo falta.

### 6. Imagen base `node:24-slim`

**Por qué slim (Debian) y no alpine:** Prisma necesita OpenSSL y su engine se compila contra glibc. Alpine usa musl, y combinarlo con Prisma suele dar problemas de binarios y de librerías. `slim` es chico y evita esa fuente de errores. El costo es unos MB más que alpine.

Si `slim` no trae OpenSSL y Prisma lo pide, se instala `openssl` en el stage `runtime`.

## Risks / Trade-offs

- [El cliente generado no se resuelve en el runtime con `--omit=dev`] → Verificarlo con un `docker run` real contra una base Postgres antes de dar la tarea por hecha (ver tasks).
- [Tag de imagen base flotante (`node:24-slim`) cambia con el tiempo] → Se acepta para la demo; fijar un digest queda como mejora si hace falta reproducibilidad estricta.
- [El container arranca pero la base no tiene tablas] → Es esperado: las migraciones no corren al arrancar. Queda documentado en el README y lo resuelve el área Despliegue.
- [Imagen más pesada de lo esperado por el query engine de Prisma] → Se acepta; no es objetivo optimizar al máximo.
