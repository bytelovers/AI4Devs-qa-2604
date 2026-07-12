## Exploration: Cypress E2E Testing for Recruitment Positions Page

### Current State
The project has a React frontend utilizing `react-beautiful-dnd` for managing drag-and-drop candidate movements across stages of an interview flow. The frontend components involved are:
- [Positions.tsx](frontend/src/components/Positions.tsx): Lists recruitment positions and navigates to the details view.
- [PositionDetails.js](frontend/src/components/PositionDetails.js): Renders the main `DragDropContext` with multiple `StageColumn` instances and manages the API updates.
- [StageColumn.js](frontend/src/components/StageColumn.js): Renders individual columns (stages) as `Droppable` areas.
- [CandidateCard.js](frontend/src/components/CandidateCard.js): Renders candidate information as a `Draggable` card.

When a candidate card is dropped onto a stage column, `onDragEnd` in `PositionDetails.js` invokes `updateCandidateStep(...)`, which performs a `PUT` request to `http://localhost:3010/candidates/${candidateId}` with the request body containing `{ applicationId, currentInterviewStep }`.

The backend is an Express server written in TypeScript:
- [candidateRoutes.ts](backend/src/routes/candidateRoutes.ts): Declares `PUT /:id` mapped to `updateCandidateStageController`.
- [candidateController.ts](backend/src/presentation/controllers/candidateController.ts): Parses request parameters and body, calling `updateCandidateStage(...)`.
- [candidateService.ts](backend/src/application/services/candidateService.ts): Validates, locates the application record, updates `currentInterviewStep`, and saves it using Prisma.

Currently, there are unit/integration tests with Jest in the backend, but there is no E2E testing framework installed or configured in the frontend.

### Affected Areas
- `frontend/package.json` — Needs `cypress` package installed as a devDependency, and scripts added for running Cypress.
- `frontend/cypress.config.js` — Needs to be created to define configuration for Cypress (e.g., `baseUrl: "http://localhost:3000"`).
- `frontend/cypress/e2e/position.cy.js` — The E2E test file that will be created to verify drag and drop and backend intercepting.
- `openspec/changes/cypress-e2e-testing/exploration.md` — The exploration report (this file).

### Approaches
1. **Keyboard-Based Drag and Drop Simulation (Native Accessibility)**
   - Simulates keyboard navigation since `react-beautiful-dnd` natively implements WAI-ARIA keyboard controls (Space to lift, Arrows to move, Space to drop).
   - Pros:
     - No external packages or plugins needed.
     - Highly reliable as it does not rely on screen coordinates.
     - Ensures accessibility compliance is covered.
   - Cons:
     - Does not test visual mouse interaction directly.
   - Effort: Low

2. **Custom Mouse Interaction Simulation via Coordinates**
   - Triggers sequential mouse events (`mousedown`, `mousemove` with coordinate offsets, `mouseup`) using Cypress commands.
   - Pros:
     - Simulates actual pointer gestures closer to physical mouse movement.
   - Cons:
     - Flaky and highly sensitive to CSS layouts, window resizing, and page scrolling.
     - Hardcoded client coordinates (`clientX`, `clientY`) can break easily.
   - Effort: Medium

3. **Cypress Interception of PUT Requests**
   - Uses `cy.intercept('PUT', '**/candidates/*').as('updateCandidateStep')` to mock or observe network calls and verify correct payloads.
   - Pros:
     - Extremely reliable and standard way to assert backend data synchronization.
     - Allows testing network failure cases.
   - Cons:
     - None, this is a best practice.
   - Effort: Low

### Recommendation
Use **Approach 1 (Keyboard-Based Drag and Drop)** in combination with **Approach 3 (PUT Interception)**. Since `react-beautiful-dnd` has native support for space/arrow drag and drop, Cypress can easily focus on the drag handle (the candidate card) and dispatch `{space}`, `{rightarrow}`, and `{space}` keys. This is robust, doesn't require extra plugins, and doesn't suffer from layout-dependent coordinate issues.

### Risks
- **Asynchronous Data Fetching**: E2E tests need to wait for positions/candidates API queries to complete. The tests must use `cy.intercept` to wait for GET requests (`/positions` and `/positions/*/candidates`) before interacting with the UI to avoid flakiness.
- **Local Storage/Session State**: Database seeds must be in a clean/predictable state when running E2E tests against a real backend database.

### Ready for Proposal
Yes — The orchestrator should proceed with creating a specification document (`proposal.md` or task definitions) outlining the steps to install Cypress, configure it, and write the spec under `frontend/cypress/e2e/position.cy.js`.
