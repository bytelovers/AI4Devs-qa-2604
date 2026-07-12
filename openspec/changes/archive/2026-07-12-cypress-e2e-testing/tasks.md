# Tasks: Cypress E2E Testing & DnD Rollback

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~200 lines |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Suggested split | Single PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | size-exception |

Decision needed before apply: Yes
Chained PRs recommended: No
Chain strategy: size-exception
400-line budget risk: Low

### Suggested Work Units
 
| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Complete E2E testing setup, UI counters, state rollback, and Cypress test suite | PR 1 | `pnpx cypress run` | Start servers (`pnpm start`) and run `pnpx cypress open` | Revert changes to frontend components, package.json, config, and test files |

## Phase 1: Infrastructure

- [x] 1.1 Add `cypress` devDependency and scripts to [package.json](frontend/package.json)
- [x] 1.2 Create Cypress config [cypress.config.js](frontend/cypress.config.js) with `baseUrl: 'http://localhost:3000'`
- [x] 1.3 Verify Cypress configuration installs and opens
      Test: Run `pnpx cypress verify`

## Phase 2: UI Modification

- [x] 2.1 Add column counters `{stage.title} ({stage.candidates.length})` in [StageColumn.js](frontend/src/components/StageColumn.js)
- [x] 2.2 Add `data-testid="candidate-card"` to card wrapper in [CandidateCard.js](frontend/src/components/CandidateCard.js)
- [x] 2.3 Verify elements render properly by running the development server
      Test: `pnpm start` in frontend folder and inspect DOM for data-testid

## Phase 3: Core Implementation

- [x] 3.1 Implement deep cloning of stages and candidates state in `onDragEnd` in [PositionDetails.js](frontend/src/components/PositionDetails.js)
- [x] 3.2 Add error propagation in `updateCandidateStep` in [PositionDetails.js](frontend/src/components/PositionDetails.js)
- [x] 3.3 Add try-catch rollback and window.alert popup in `onDragEnd` in [PositionDetails.js](frontend/src/components/PositionDetails.js)
- [x] 3.4 Verify existing Jest test suite passes without regression (N/A: No test files exist in frontend/src, see verify_report.md)
      Test: Run `pnpm test` inside the frontend directory

## Phase 4: E2E Implementation

- [x] 4.1 Create Cypress E2E tests in [position.cy.js](frontend/cypress/e2e/position.cy.js) for keyboard drag-and-drop
- [x] 4.2 Add persistence verification test utilizing `cy.reload()` in [position.cy.js](frontend/cypress/e2e/position.cy.js)
- [x] 4.3 Add rollback verification test utilizing API stubbed error (500) and window.alert interception in [position.cy.js](frontend/cypress/e2e/position.cy.js)

## Phase 5: Verification

- [x] 5.1 Start backend and frontend development servers
      Test: Run `pnpm start` in both directories
- [x] 5.2 Run the entire Cypress E2E test suite
      Test: Run `pnpx cypress run` in the frontend directory
- [x] 5.3 Write initial prompts documentation [prompts-iniciales.md](prompts/prompts-iniciales.md)

