# ✍️ Pruebas E2E con Cypress 🔴 | AI4Devs 2026/04

Source: https://training.lidr.co/posts/ai4devs-202604-%E2%9C%8D%EF%B8%8F-pruebas-e2e-con-cypress-%F0%9F%94%B4-101347752

En este ejercicio, tu misión es aplicar los conocimientos adquiridos de Cypress para probar la interfaz "position" que has creado anteriormente. Vamos a asegurarnos de que la interfaz funciona correctamente mediante pruebas End-to-End (E2E).


3. Requisitos del Ejercicio


1. Configurar Cypress en el Proyecto:

Si no lo has hecho ya, instala Cypress en tu proyecto.

npm install cypress --save-dev

2. Crear Pruebas E2E para la Interfaz "position":

Debes crear pruebas E2E para verificar los siguientes escenarios:

Carga de la Página de Position:

Verifica que el título de la posición se muestra correctamente.

Verifica que se muestran las columnas correspondientes a cada fase del proceso de contratación.

Verifica que las tarjetas de los candidatos se muestran en la columna correcta según su fase actual.

Cambio de Fase de un Candidato:

Simula el arrastre de una tarjeta de candidato de una columna a otra.

Verifica que la tarjeta del candidato se mueve a la nueva columna.

Verifica que la fase del candidato se actualiza correctamente en el backend mediante el endpoint PUT /candidate/:id.

4. Entrega del Ejercicio
Pull Request:

Realiza un pull request en el repositorio, incluyendo los cambios en las páginas, lógica, etc. en la carpeta /frontend.

Asegúrate de incluir un archivo prompts-iniciales.md en la carpeta prompts con la descripción del ejercicio y las instrucciones necesarias para la ejecución de las pruebas E2E.

Crear Pruebas E2E:

Crea un archivo de prueba position.spec.js en la carpeta /cypress/integration.

Escribe pruebas E2E para verificar la carga de la página y el cambio de fase de un candidato.

Ejecución de Pruebas:

Ejecuta las pruebas con el comando:


npx cypress open
