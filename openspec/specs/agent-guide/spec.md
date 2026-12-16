# agent-guide Specification

## Purpose

Dar a cualquier agente de código una guía única y breve en la raíz del repo sobre cómo validar, organizar y entregar cambios, de modo que cada sesión no parta de cero y todas las herramientas lean lo mismo.

## Requirements

### Requirement: Guía única en la raíz
El repo SHALL tener un `AGENTS.md` en la raíz como única fuente de la guía para agentes. Las guías específicas de una herramienta MUST limitarse a importarlo, sin repetir su contenido.

#### Scenario: Agente abre el repo
- **WHEN** un agente de código inicia una sesión en la raíz del repo
- **THEN** encuentra `AGENTS.md` con la guía de trabajo

#### Scenario: Claude Code lee la guía
- **WHEN** Claude Code carga `CLAUDE.md`
- **THEN** `CLAUDE.md` importa `AGENTS.md` y no contiene reglas propias duplicadas

### Requirement: Comandos de validación
`AGENTS.md` SHALL listar los comandos para validar un cambio (lint de solo lectura, build, tests unitarios y tests de integración) y cuándo usar cada uno. Cada comando MUST existir en los scripts de `package.json`, salvo los de herramientas externas que el CI también usa.

#### Scenario: Comando existente
- **WHEN** se compara cada comando `npm run <script>` de `AGENTS.md` con `package.json`
- **THEN** todos los scripts mencionados existen

#### Scenario: Coincidencia con el CI
- **WHEN** se comparan los comandos de validación de `AGENTS.md` con los pasos de `.github/workflows/ci.yml`
- **THEN** todo paso de validación del CI figura en `AGENTS.md`

#### Scenario: Lint que modifica archivos
- **WHEN** `AGENTS.md` menciona `npm run lint`
- **THEN** advierte que corrige archivos y recomienda `npm run lint:check` para validar

### Requirement: Preparación del entorno
`AGENTS.md` SHALL indicar los pasos previos que un agente no deduce del código: crear `.env` a partir de `.env.example`, generar el cliente de Prisma, y levantar y bajar la base de los tests de integración con Docker.

#### Scenario: Tests de integración
- **WHEN** un agente va a correr los tests de integración
- **THEN** `AGENTS.md` le indica levantar la base antes y bajarla después

### Requirement: Flujo de trabajo preservado
`AGENTS.md` SHALL conservar sin cambios de significado las reglas que hoy están en `CLAUDE.md`: cambios en `openspec/changes/`, tickets, formato de ramas, cierre de tickets e idioma.

#### Scenario: Reglas de ramas
- **WHEN** se lee la sección de ramas de `AGENTS.md`
- **THEN** exige el formato `tipo-idTicket/nombre-rama`, creada desde `main` actualizado

#### Scenario: Ninguna regla se pierde
- **WHEN** se compara el contenido anterior de `CLAUDE.md` con `AGENTS.md`
- **THEN** cada regla anterior figura en `AGENTS.md`

### Requirement: Límites explícitos
`AGENTS.md` SHALL declarar qué un agente no debe hacer sin pedido explícito: modificar `.env`, `generated/` y `dist/`, hacer push o merge, generar una migración riesgosa y agregar una migración a la lista de revisadas. Una migración es riesgosa si borra o renombra tablas o columnas, cambia un tipo, agrega una columna obligatoria sin default o modifica datos existentes.

#### Scenario: Archivos generados
- **WHEN** un agente lee la sección de límites
- **THEN** sabe que `.env`, `generated/` y `dist/` no se editan a mano

#### Scenario: Cambio de schema riesgoso
- **WHEN** un agente necesita un cambio de schema que borra una columna para implementar una tarea
- **THEN** pregunta al usuario antes de generar la migración, y explica qué datos se pierden o qué puede fallar

#### Scenario: Confirmar una migración riesgosa
- **WHEN** el control de migraciones riesgosas falla por una migración que generó el agente
- **THEN** el agente no la agrega a la lista de revisadas sin el OK del usuario

### Requirement: Índice de referencias
`AGENTS.md` SHALL enlazar a las referencias de `docs/` con una frase que diga cuándo leer cada una, y todo enlace MUST apuntar a un archivo existente. El detalle de convenciones y arquitectura MUST vivir en esas referencias y no en `AGENTS.md`.

#### Scenario: Enlaces válidos
- **WHEN** se resuelve cada enlace relativo de `AGENTS.md`
- **THEN** todos apuntan a archivos que existen en el repo

#### Scenario: Referencia con criterio de uso
- **WHEN** `AGENTS.md` enlaza a una referencia
- **THEN** indica en qué tipo de tarea conviene leerla

### Requirement: Guía breve
`AGENTS.md` SHALL tener como máximo 100 líneas y contener solo lo que un agente no puede deducir leyendo el código.

#### Scenario: Tamaño
- **WHEN** se cuentan las líneas de `AGENTS.md`
- **THEN** no superan 100
