# Prompts Iniciales

Este documento describe la secuencia de prompts e instrucciones profesionales utilizadas para inicializar y configurar este espacio de trabajo (workspace) para el desarrollo de pruebas E2E con Cypress y la implementación del flujo de Rollback para Drag and Drop.

## 1. Contexto y Objetivos del Workspace

El objetivo principal fue robustecer el frontend de la plataforma de reclutamiento (tablero Kanban) mediante:
1. **Configuración de Pruebas E2E**: Integración de Cypress en el frontend para automatizar los flujos de interacción clave.
2. **Robustez de la UI (State Safety)**: Implementación de la clonación profunda del estado en React (`PositionDetails.js`) para asegurar que el tablero Kanban mantenga la integridad y permita realizar rollbacks en caso de fallos de red o errores HTTP 500 del backend.
3. **Manejo de Errores e Intercepción**: Interceptar las peticiones de actualización del estado del candidato y alertar visualmente al usuario si la sincronización con el servidor falla, restaurando la posición original de las tarjetas de candidatos.

## 2. Prompts de Inicialización Utilizados

Los siguientes prompts estructuraron el arranque del proyecto:

### Paso A: Definición de Especificaciones E2E e Interceptores
* **Prompt**:
  > *"Configurar e instalar Cypress como una dependencia de desarrollo en el subdirectorio frontend. Definir un archivo de configuración `cypress.config.js` con el `baseUrl` configurado en `http://localhost:3000`. Actualizar el archivo `package.json` de frontend con los scripts estándar para abrir y ejecutar Cypress en modo headless. Diseñar un caso de prueba detallado en la ruta `frontend/cypress/e2e/position.cy.js` que cubra:*
  > *1. Renderizado de contadores de candidatos por cada columna de entrevista.*
  > *2. Arrastre y soltado de tarjetas usando controles de accesibilidad por teclado (WAI-ARIA) para evitar flujos inestables de ratón.*
  > *3. Persistencia tras la recarga de página (recarga con cy.reload).*
  > *4. Reversión de estado y alerta al usuario tras interceptar un error API 500 (rollback de interfaz)."*

### Paso B: Implementación de la Lógica de Rollback y Seguridad de Estado
* **Prompt**:
  > *"Modificar el componente React `PositionDetails.js` para asegurar que el estado de las etapas y candidatos no se mute directamente (pointer mutations). Aplicar clonación profunda del estado previo (`previousStages`) y clonar el estado para la mutación optimista (`newStages`). Asegurar que la función `updateCandidateStep` propague los errores hacia arriba al interceptar fallos de red. En `onDragEnd`, envolver la llamada API en un bloque `try-catch` para que, en caso de lanzar una excepción, se restaure el estado anterior (`setStages(previousStages)`) y se alerte al usuario mediante `window.alert('Error updating candidate status. Restoring previous state.')`."*

### Paso C: Elementos y Selectores del DOM para Pruebas E2E
* **Prompt**:
  > *"Actualizar el componente de columna (`StageColumn.js`) para que incluya contadores de candidatos en el encabezado de cada tarjeta utilizando el formato `{stage.title} ({stage.candidates.length})`. Modificar la tarjeta de candidato (`CandidateCard.js`) agregando el atributo `data-testid="candidate-card"` para permitir la selección precisa desde los selectores E2E de Cypress de manera desacoplada del estilo visual o de clases CSS."*

## 3. Plan de Verificación y Criterios de Éxito

La suite de pruebas E2E en `frontend/cypress/e2e/position.cy.js` valida que:
- Los encabezados muestren los contadores actualizados al mover tarjetas.
- El movimiento persista de forma exitosa tras refrescar la página.
- El estado visual se restaure y se llame a `window.alert` en caso de error 500 simulado por `cy.intercept`.
