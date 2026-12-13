# Tasks

## 1. Base común

- [x] 1.1 Crear `AppException` y el tipo de definición en `src/common/errors/`; verificar con un spec el status, `code`, `message` y `params`
- [x] 1.2 Agregar `code`, `params` y `errors` a `HttpExceptionFilter`, con el código genérico por status; verificar con un spec `AppException`, `401`, `404` y un error no controlado
- [x] 1.3 Crear el `exceptionFactory` de validación y conectarlo en `configure-app.ts`; verificar con un spec los escenarios de "Detalle de validación"
- [x] 1.4 Quitar los mensajes propios de los DTOs y pasar a inglés el `message` de éxito; verificar con `npm test`

## 2. Migración por módulo

Cada tarea crea el archivo de errores, reemplaza los `throw`, ajusta sus specs a `code` y status, y se verifica con `npm test -- <módulo>`.

- [x] 2.1 `users`, incluidos los errores de usuario y veterinario que usan otros módulos
- [x] 2.2 `auth`, incluida la constante del refresh token
- [x] 2.3 `owners` y `pets`
- [x] 2.4 `clinical-services` y `schedule`
- [x] 2.5 `appointments`
- [x] 2.6 `medical-records`
- [x] 2.7 `RolesGuard`, con sus errores en `src/common/errors/`

## 3. Enforcement y documentación

- [x] 3.1 Agregar la regla de lint y verificar que falla ante un `import { NotFoundException }` de prueba y pasa sin él con `npm run lint:check`
- [x] 3.2 Actualizar `docs/conventions.md`, `docs/architecture.md` y la sección de errores de `AGENTS.md`; verificar que `AGENTS.md` no supera 100 líneas y que los enlaces existen

## 4. Verificación integral

- [x] 4.1 Agregar un test de integración con un error de negocio, uno de validación y uno sin token; verificar con `npm run test:integration`
- [x] 4.2 Correr `npm run lint:check`, `npm run build`, `npm test` y los tests de integración en verde
