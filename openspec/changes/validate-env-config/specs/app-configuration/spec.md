# Spec Delta

## ADDED Requirements

### Requirement: Variables obligatorias al arrancar
La aplicación SHALL negarse a arrancar si falta o está vacía alguna variable obligatoria: `DATABASE_URL`, `VERSION`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` o `RESET_PASSWORD_DEFAULT`.

#### Scenario: Falta el secreto del JWT
- **WHEN** la aplicación arranca sin `JWT_SECRET`
- **THEN** no termina de inicializarse y el error nombra `JWT_SECRET`

#### Scenario: Variable vacía
- **WHEN** la aplicación arranca con `DATABASE_URL` definida como texto vacío
- **THEN** no termina de inicializarse y el error nombra `DATABASE_URL`

#### Scenario: Entorno completo
- **WHEN** la aplicación arranca con todas las variables obligatorias definidas y válidas
- **THEN** se inicializa con normalidad

### Requirement: Formato de las variables
Las variables con formato SHALL validarse al arrancar, sean obligatorias u opcionales. `DATABASE_URL` MUST ser una URL `mysql://`, `SUPERADMIN_EMAIL` un email, `PORT` un entero entre 1 y 65535, `LOG_LEVEL` un nivel de log conocido, `JWT_REFRESH_EXPIRES_IN_DAYS` un entero positivo, y `SCHEDULE_CONFIG_START_TIME` y `SCHEDULE_CONFIG_END_TIME` horas enteras entre 0 y 24.

#### Scenario: Puerto inválido
- **WHEN** la aplicación arranca con `PORT=abc`
- **THEN** no termina de inicializarse y el error nombra `PORT`

#### Scenario: Email del superadmin inválido
- **WHEN** la aplicación arranca con `SUPERADMIN_EMAIL=superadmin`
- **THEN** no termina de inicializarse y el error nombra `SUPERADMIN_EMAIL`

#### Scenario: Nivel de log desconocido
- **WHEN** la aplicación arranca con `LOG_LEVEL=verbose`
- **THEN** no termina de inicializarse y el error nombra `LOG_LEVEL`

### Requirement: Valores por defecto de las variables opcionales
Si una variable opcional no está definida, la aplicación SHALL arrancar con su valor por defecto: `PORT` 3000, `LOG_LEVEL` `info`, `JWT_REFRESH_EXPIRES_IN_DAYS` 7, `SCHEDULE_CONFIG_START_TIME` 9 y `SCHEDULE_CONFIG_END_TIME` 18.

#### Scenario: Sin variables opcionales
- **WHEN** la aplicación arranca solo con las variables obligatorias
- **THEN** se inicializa y usa los valores por defecto de las opcionales

### Requirement: Error de configuración completo y sin secretos
Cuando la validación falla, el error SHALL nombrar todas las variables con problema en un solo mensaje, cada una con lo que se esperaba. El error MUST NOT incluir el valor de ninguna variable.

#### Scenario: Varias variables con problema
- **WHEN** la aplicación arranca sin `JWT_SECRET` y con `PORT=abc`
- **THEN** un solo error nombra `JWT_SECRET` y `PORT`

#### Scenario: Valor inválido de una variable secreta
- **WHEN** la aplicación arranca con `DATABASE_URL` definida con un valor que no es una URL `mysql://`
- **THEN** el error nombra `DATABASE_URL` y no contiene su valor
