# Spec Delta

## MODIFIED Requirements

### Requirement: Formato de las variables
Las variables con formato SHALL validarse al arrancar, sean obligatorias u opcionales. `DATABASE_URL` MUST ser una URL `postgresql://`, `SUPERADMIN_EMAIL` un email, `PORT` un entero entre 1 y 65535, `LOG_LEVEL` un nivel de log conocido, `JWT_REFRESH_EXPIRES_IN_DAYS` un entero positivo, y `SCHEDULE_CONFIG_START_TIME` y `SCHEDULE_CONFIG_END_TIME` horas enteras entre 0 y 24.

#### Scenario: Puerto inválido
- **WHEN** la aplicación arranca con `PORT=abc`
- **THEN** no termina de inicializarse y el error nombra `PORT`

#### Scenario: Email del superadmin inválido
- **WHEN** la aplicación arranca con `SUPERADMIN_EMAIL=superadmin`
- **THEN** no termina de inicializarse y el error nombra `SUPERADMIN_EMAIL`

#### Scenario: Nivel de log desconocido
- **WHEN** la aplicación arranca con `LOG_LEVEL=verbose`
- **THEN** no termina de inicializarse y el error nombra `LOG_LEVEL`

#### Scenario: URL de MySQL
- **WHEN** la aplicación arranca con `DATABASE_URL=mysql://root:root@localhost:3306/saluvet_db`
- **THEN** no termina de inicializarse y el error nombra `DATABASE_URL`

### Requirement: Error de configuración completo y sin secretos
Cuando la validación falla, el error SHALL nombrar todas las variables con problema en un solo mensaje, cada una con lo que se esperaba. El error MUST NOT incluir el valor de ninguna variable.

#### Scenario: Varias variables con problema
- **WHEN** la aplicación arranca sin `JWT_SECRET` y con `PORT=abc`
- **THEN** un solo error nombra `JWT_SECRET` y `PORT`

#### Scenario: Valor inválido de una variable secreta
- **WHEN** la aplicación arranca con `DATABASE_URL` definida con un valor que no es una URL `postgresql://`
- **THEN** el error nombra `DATABASE_URL` y no contiene su valor
