# Spec Delta

## ADDED Requirements

### Requirement: Búsqueda paginada con filtro
Los tests de la búsqueda de mascotas SHALL verificar que, con un término de búsqueda y paginación a la vez, el filtro se aplica tanto a la consulta de resultados como al conteo, y que la metadata de la página refleja lo pedido.

#### Scenario: Filtro combinado con paginación
- **WHEN** se buscan mascotas con un término, página, tamaño y orden
- **THEN** el test verifica que la consulta de resultados y el conteo usan el mismo filtro
- **AND** verifica que la metadata tiene el total, la página, el tamaño y el orden pedidos

### Requirement: Término de búsqueda vacío
Los tests de la búsqueda de mascotas SHALL verificar que un término compuesto solo por espacios se trata como una búsqueda sin filtro.

#### Scenario: Término con solo espacios
- **WHEN** se buscan mascotas con un término que solo tiene espacios
- **THEN** el test verifica que la consulta de resultados y el conteo se hacen sin filtro

### Requirement: Sin tests vacíos en Pets
Ningún test del servicio de Pets SHALL pasar sin ejecutar el código que prueba ni verificar un resultado.

#### Scenario: Todo test verifica algo
- **WHEN** se revisa `pets.service.spec.ts`
- **THEN** cada test llama al servicio y tiene al menos una verificación
- **AND** no quedan comentarios `TODO` de tests pendientes
