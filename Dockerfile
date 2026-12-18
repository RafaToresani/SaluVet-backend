# Imagen de producción de SaluVet-backend. Las decisiones están explicadas en
# openspec/changes/add-dockerfile/design.md (o en openspec/specs/container-image/ una vez archivado).
#
# Por qué multi-stage: compilar necesita TypeScript, el CLI de Nest y prisma
# (devDependencies, cientos de MB) y ejecutar no. Con dos stages, el build usa
# todo lo que necesita y la imagen final lleva solo lo que corre: menos tamaño,
# menos superficie de ataque y nada de código fuente ni tests en producción.
#
# Por qué node:24-slim y no alpine: Prisma necesita OpenSSL y su query engine
# está compilado contra glibc. Alpine usa musl y suele dar problemas con Prisma.
# La versión mayor de Node coincide con .nvmrc y `engines` de package.json.

# ---------- Stage 1: build ----------
FROM node:24-slim AS build
WORKDIR /app

# Prisma necesita OpenSSL para detectar y cargar su engine.
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

# Primero solo los manifiestos: esta capa se reutiliza mientras no cambien las
# dependencias, aunque cambie el código.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# `generated/prisma` no está en git (.gitignore) y contiene el engine del sistema
# operativo donde se genera. Se genera acá, en Linux, para que coincida con la
# imagen y con el schema versionado. Por eso `generated` está en .dockerignore.
RUN npx prisma generate
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM node:24-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

# Sin privilegios: si alguien explota la app, no obtiene root en el container.
# Todo lo que sigue se instala y se copia ya como `node` (con --chown), en vez de
# un `chown -R` al final, que duplicaría en una capa nueva todo node_modules.
RUN chown node:node /app
USER node

# Dependencias de producción instaladas desde cero (no se copia el node_modules
# del build, que trae las devDependencies del proyecto). `prisma` y `typescript`
# aparecen igual porque son peer dependencies de @prisma/client.
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Solo lo compilado y el cliente de Prisma generado en el stage anterior.
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/generated ./generated

# Informativo. El puerto real lo define la variable PORT (Render la inyecta).
# No se fija ninguna variable obligatoria ni secreto en la imagen.
EXPOSE 3000

CMD ["node", "dist/main"]
