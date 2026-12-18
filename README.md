![SaluVet](./assets/pic.jpg)

# 🐾 SaluVet MVP

#### Versión: 1.0

### [Bitácora](/docs/product/bitacora.md)
### [Historias de Usuario](/docs/product/user-stories.md)

---

SaluVet es un sistema de gestión diseñado para clínicas veterinarias, con el objetivo de organizar eficientemente la atención de pacientes (mascotas), el historial médico, la vacunación y los turnos. El sistema contempla múltiples roles con permisos diferenciados para reflejar el flujo de trabajo real de una clínica veterinaria.

---

## 🎯 Problema que resuelve.
Actualmente, muchas veterinarias gestionan sus operaciones de forma manual o con herramientas genéricas como planillas, agendas en papel o software sin adaptación al rubro. Esto genera:

* Pérdida o duplicación de información médica.

* Turnos superpuestos o mal asignados.

* Dificultad para hacer seguimiento de vacunaciones.

* Acceso desorganizado a la información de mascotas y dueños.

SaluVet busca resolver estos problemas con una API centralizada, accesible por múltiples roles, permitiendo registrar, visualizar y gestionar la información clave de manera ordenada y segura.

---

## 👥 Roles del sistema
* ***Superadmin***: Responsable de configurar la clínica. Puede crear usuarios (recepcionistas y veterinarios), ver reportes generales y administrar la base completa.

* ***Recepcionista***: Administra los turnos, registra nuevos dueños y mascotas, y gestiona la atención inicial.

* ***Veterinario***: Registra consultas médicas, aplica vacunas y accede al historial clínico de sus pacientes.

* ***Dueño de mascota (futuro módulo)***: Podrá visualizar turnos, historial y vacunas de su mascota.

---

## 🖥️ Tecnologías

NestJS - TypeScript - PostgreSQL - Prisma - Swagger - JWT

---

## Variables de entorno

En un archivo llamado ``.env`` copiar y pegar las siguientes variables de entorno.
```
NODE_ENV=development
PORT=7500
VERSION=v1

#Database
DATABASE_TYPE=postgresql
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=saluvet_db
DATABASE_USERNAME=TuUsuario
DATABASE_PASSWORD=TuPassword
DATABASE_URL=${DATABASE_TYPE}://${DATABASE_USERNAME}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}

#JWT
JWT_SECRET=supersecreto
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN_DAYS=7

#Superadmin Credentials
SUPERADMIN_EMAIL=superadmin@saluvet.com
SUPERADMIN_PASSWORD=password123
SUPERADMIN_NAME=superadmin

#ResetPassword
RESET_PASSWORD_DEFAULT=saluvet123

#ScheduleConfigDayVariables
DEFAULT_STARTIME=8
DEFAULT_ENDTIME=16

```

---

## 💻 Instalación paso a paso

### 1. Clonar el proyecto e instalar dependencias.
```bash
git clone https://github.com/RafaToresani/SaluVet-backend.git
cd saluvet
npm install
```
### 2. Crear base de datos PostgreSQL vacía.
(usar el nombre que hayas definido en .env)
```sql
CREATE DATABASE saluvet_db;
```
Si venís de una versión con MySQL, `DATABASE_URL` tiene que pasar a `postgresql://`: la app no arranca con `mysql://`. Las bases MySQL existentes no se migran, se descartan.

### 3. Aplicar migraciones con Prisma.
```bash
npm run migrate:dev
```
Para cambiar el schema y crear migraciones, ver [docs/migrations.md](docs/migrations.md).
### 4. Compilar y correr el proyecto

```bash
# development
 npm run start

# watch mode
 npm run start:dev

# production mode
 npm run start:prod
```
### 5. Ingresar a swagger
```bash
http://localhost:7500/docs

```

### 6. Ingresar con el superadmin creado automáticamente (según tu .env) y empezar a probar el sistema.
```json
{
  "email": "superadmin@saluvet.com",
  "password": "password123"
}
```

## 🐳 Imagen de Docker

El `Dockerfile` arma la imagen de producción en dos stages (compila en uno, ejecuta en otro). Las razones están comentadas en el propio archivo.

```bash
# Construir la imagen
docker build -t saluvet-backend .

# Correrla contra una base PostgreSQL ya migrada
docker run --rm -p 7500:7500 \
  -e PORT=7500 \
  -e DATABASE_URL=postgresql://usuario:clave@host:5432/saluvet \
  -e VERSION=v1 \
  -e JWT_SECRET=un-secreto -e JWT_EXPIRES_IN=15m \
  -e SUPERADMIN_NAME=superadmin -e SUPERADMIN_EMAIL=superadmin@saluvet.com -e SUPERADMIN_PASSWORD=password123 \
  -e RESET_PASSWORD_DEFAULT=saluvet123 \
  saluvet-backend
```

- La imagen no lleva `.env` ni secretos: todo se pasa como variables de entorno al correrla. Las obligatorias son las de [Variables de entorno](#variables-de-entorno); si falta alguna, el container no arranca y el error dice cuál.
- Las migraciones **no** corren al arrancar. Aplicalas antes con `npm run migrate:deploy` apuntando a la base.
- Dentro de un container, `localhost` es el propio container. Para llegar a una base en tu máquina usá `host.docker.internal` en `DATABASE_URL`.

## ✅ Calidad y CI

```bash
# Lint que corrige archivos automáticamente (modifica el código)
npm run lint

# Lint de solo lectura: reporta errores sin modificar nada (el que usa el CI)
npm run lint:check

npm run build
npm test
```

### Tests de integración

Corren contra una base PostgreSQL real y descartable (`saluvet_test`), con la app configurada igual que en ejecución. Requieren [Docker](https://www.docker.com/products/docker-desktop/).

```bash
# 1. Levantar la base de test (PostgreSQL 17 en el puerto 5433, no toca tu base de desarrollo)
npm run test:db:up

# 2. Correr los tests (aplica las migraciones y limpia los datos entre tests)
npm run test:integration

# 3. Apagar y borrar la base de test
npm run test:db:down
```

- `npm test` corre solo los tests unitarios y no necesita base de datos.
- Para usar otra versión de PostgreSQL: `POSTGRES_IMAGE=postgres:16-alpine npm run test:db:up`.
- Para usar otra base, definí `DATABASE_URL`. Los tests se niegan a correr si el nombre de la base no termina en `_test`.
- Los tests están en `test/integration/` y se llaman `*.int-spec.ts`. Usan `createTestApp()` y `resetDatabase(app)` de `test/integration/helpers/test-app.ts`.

El workflow `.github/workflows/ci.yml` corre en cada pull request y en cada push a `main` y `develop`, en la versión de Node declarada en `.nvmrc` (Node 24) y tiene dos jobs. `validate`, sin base de datos, ejecuta en este orden: `npm ci`, `npm run migrate:check-risky`, `npx prisma generate`, `npm run lint:check`, `npm run build` y `npm test`. `integration` levanta un servicio PostgreSQL 17, genera el cliente de Prisma, corre `npm run migrate:check-drift` y después `npm run test:integration`. Los dos controles de migraciones se explican en [docs/migrations.md](docs/migrations.md). Si un paso falla, el pipeline queda en rojo.
