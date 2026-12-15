# http-security Specification

## Purpose

Proteger la API frente al abuso de requests, como la prueba masiva de contraseñas, y definir qué orígenes y protecciones del navegador acepta.

## Requirements

### Requirement: Límite general de requests por IP
La API SHALL aceptar como máximo `RATE_LIMIT_MAX` requests por IP en cada ventana de `RATE_LIMIT_TTL_SECONDS` segundos, en todas sus rutas. Por defecto, 100 requests cada 60 segundos.

#### Scenario: Dentro del límite
- **WHEN** una IP hace menos requests que el límite general dentro de la ventana
- **THEN** la API las procesa con normalidad

#### Scenario: Límite superado
- **WHEN** una IP supera el límite general dentro de la ventana
- **THEN** los requests siguientes de esa IP reciben `429` hasta que termina la ventana

### Requirement: Límite estricto en las rutas de autenticación
`POST /auth/login` y `POST /auth/refresh` SHALL aceptar como máximo `AUTH_RATE_LIMIT_MAX` requests por IP en cada ventana, 5 por defecto, además del límite general. El límite cuenta todos los intentos, exitosos o no.

#### Scenario: Prueba de contraseñas
- **WHEN** una IP envía a `POST /auth/login` más intentos que el límite de autenticación dentro de la ventana
- **THEN** los intentos siguientes reciben `429` sin verificar las credenciales

#### Scenario: Otras rutas no usan el límite estricto
- **WHEN** una IP supera el límite de autenticación en `POST /auth/login`
- **THEN** sus requests a rutas que no son de autenticación se siguen procesando mientras no supere el límite general

### Requirement: Respuesta al superar un límite
Un request rechazado por límite SHALL recibir `429` con el formato de error de la API, `code` `RATE_LIMIT_EXCEEDED`, `message` en inglés y el header `Retry-After` con los segundos que faltan para poder reintentar.

#### Scenario: Cuerpo y headers del rechazo
- **WHEN** un request es rechazado por límite
- **THEN** la respuesta tiene status `429`, `success: false`, `code: "RATE_LIMIT_EXCEEDED"` y un `Retry-After` con un número positivo de segundos

### Requirement: Headers de seguridad
Toda respuesta de la API SHALL incluir headers de seguridad que impidan que el navegador adivine el tipo de contenido (`X-Content-Type-Options: nosniff`), que la página se muestre dentro de un frame de otro sitio y que se indique la tecnología del servidor (sin `X-Powered-By`). La documentación de Swagger en `/docs` MUST seguir funcionando en el navegador.

#### Scenario: Respuesta de la API
- **WHEN** se hace cualquier request a la API, exitoso o con error
- **THEN** la respuesta incluye `X-Content-Type-Options: nosniff` y `X-Frame-Options`, y no incluye `X-Powered-By`

#### Scenario: Swagger
- **WHEN** se abre `/docs` en un navegador
- **THEN** la documentación carga y se pueden probar los endpoints

### Requirement: Orígenes permitidos por CORS
La API SHALL permitir requests de navegador solo desde los orígenes listados en `CORS_ORIGINS`, separados por comas. Si la variable no está definida o está vacía, no SHALL permitir ningún origen externo. Las respuestas a un origen permitido MUST exponer los headers `X-Request-Id` y `Retry-After`.

#### Scenario: Origen permitido
- **WHEN** llega un request con `Origin` igual a uno de los orígenes de `CORS_ORIGINS`
- **THEN** la respuesta incluye `Access-Control-Allow-Origin` con ese origen y expone `X-Request-Id` y `Retry-After`

#### Scenario: Preflight de un origen permitido
- **WHEN** un navegador envía un preflight `OPTIONS` desde un origen permitido pidiendo el header `Authorization`
- **THEN** la respuesta lo autoriza

#### Scenario: Origen no permitido
- **WHEN** llega un request con un `Origin` que no está en `CORS_ORIGINS`
- **THEN** la respuesta no incluye `Access-Control-Allow-Origin`

#### Scenario: Sin orígenes configurados
- **WHEN** `CORS_ORIGINS` no está definida y llega un request con cualquier `Origin`
- **THEN** la respuesta no incluye `Access-Control-Allow-Origin`

### Requirement: Configuración de los límites y orígenes
`RATE_LIMIT_TTL_SECONDS`, `RATE_LIMIT_MAX` y `AUTH_RATE_LIMIT_MAX` SHALL ser opcionales y, si se definen, enteros positivos. Cada origen de `CORS_ORIGINS` MUST ser una URL `http` o `https` sin ruta. Un valor inválido MUST impedir que la aplicación arranque, con un error que nombre la variable.

#### Scenario: Límite inválido
- **WHEN** la aplicación arranca con `RATE_LIMIT_MAX=0`
- **THEN** no termina de inicializarse y el error nombra `RATE_LIMIT_MAX`

#### Scenario: Origen inválido
- **WHEN** la aplicación arranca con `CORS_ORIGINS=http://localhost:5173,not-a-url`
- **THEN** no termina de inicializarse y el error nombra `CORS_ORIGINS`
