# Proposal: Cypress E2E Testing & DnD Rollback

## Intent
Establish frontend E2E tests for the candidate recruitment positions board and introduce robust state rollback functionality when candidate update API calls fail.

## Scope

### In Scope
- **Cypress Setup**: Install Cypress in `frontend` and configure `baseUrl`.
- **E2E Tests**: Implement `frontend/cypress/e2e/position.cy.js` to verify drag-and-drop, stage persistence (`cy.reload`), and UI card counters.
- **Rollback on API Failure**: Update `PositionDetails.js` to revert stage updates and alert the user if `PUT /candidates/:id` fails.
- **API Interception**: Add E2E tests mocking API failures to verify rollback logic and alerts.

### Out of Scope
- Backend changes to validation or database schema.
- UI drag-and-drop animations or style overhaul.
- Multi-user authentication flows.

## Capabilities

### New Capabilities
- `cypress-e2e-testing`: Cypress test suite verifying kanban drag-and-drop flows, persistence, counters, and error states under `frontend/cypress/e2e/position.cy.js`.

### Modified Capabilities
- `candidate-stage-management`: If updating the candidate's stage fails, the UI MUST revert the card to its original stage and display an error alert.

## Approach
1. **Rollback Implementation**:
   - Save prior stage state before mutating.
   - Catch fetch errors in `updateCandidateStep` and restore state.
   - Alert the user using a window alert or Toast.
2. **Cypress Setup**:
   - Run `pnpm add -D cypress` in `frontend`.
   - Configure `cypress.config.js` with `baseUrl`.
3. **Robust Drag-and-Drop Tests**:
   - Use keyboard navigation (Space, Arrow keys, Space) on `react-beautiful-dnd` drag handles to prevent coordinate-related test flakiness.
   - Intercept API calls (`PUT` requests) and verify payloads.
   - Test reload persistence using `cy.reload()`.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `frontend/package.json` | Modified | Add `cypress` devDependency and scripts. |
| `frontend/cypress.config.js` | New | Set baseUrl and config. |
| `frontend/cypress/e2e/position.cy.js` | New | E2E tests for board flow. |
| `frontend/src/components/PositionDetails.js` | Modified | Rollback on PUT failure and user alert. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Database state drift | Medium | Tests use seeded state ('Senior Full-Stack Engineer'). |
| E2E test flakiness | Low | Wait for initial API requests and use keyboard shortcuts. |

## Rollback Plan
Revert changes to `PositionDetails.js` and `package.json`, delete the `cypress` folder and `cypress.config.js`.

## Dependencies
- Node.js & local Dev server running.
- Prisma seeded dev database.

## Success Criteria
- [ ] E2E tests run successfully via `pnpx cypress run`.
- [ ] Card reverts to original column on failed PUT and shows alert.
- [ ] Card counters and persistent positions verified on reload.
