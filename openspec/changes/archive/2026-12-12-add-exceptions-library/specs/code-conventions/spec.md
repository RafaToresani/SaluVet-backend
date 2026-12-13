# Spec Delta

## MODIFIED Requirements

### Requirement: Magic strings y mensajes
Los valores de dominio SHALL usar los enums de `generated/prisma`. El documento SHALL exigir que todo error se declare con su código, status y mensaje en inglés en el módulo dueño, y prohibir los mensajes de excepción inline, nombrando la regla de lint que lo hace cumplir.

#### Scenario: Valor de dominio
- **WHEN** el código necesita un rol, estado, género, especie o día
- **THEN** usa el enum (p. ej. `EUserRole.SUPERADMIN` en `src/app.module.ts`), no un literal

#### Scenario: Mensaje de excepción
- **WHEN** se lee la regla sobre errores
- **THEN** indica dónde declararlos y cómo lanzarlos, y no figura como brecha

## ADDED Requirements

### Requirement: Organización de declaraciones
`docs/conventions.md` SHALL indicar en qué carpeta va cada declaración: interfaces en `interfaces/`, type aliases en `types/`, constantes en `constants/` y funciones auxiliares en `utils/`. Las funciones con nombre SHALL escribirse con `function`. El documento SHALL decir que hoy no hay regla de lint que lo haga cumplir.

#### Scenario: Interfaz nueva
- **WHEN** se necesita declarar una interfaz propia de un módulo
- **THEN** el documento indica ubicarla en `interfaces/` del módulo
