# Design: Cypress E2E Testing & DnD Rollback

## Technical Approach

To implement a robust, reliable Kanban drag-and-drop experience, we will address two main challenges:
1. **Frontend State Safety**: Deep clone React states to avoid direct pointer mutations, enabling reliable state rollback and error alerts when candidate stage updates fail.
2. **Cypress E2E Automation**: Use keyboard-based drag-and-drop simulation to bypass mouse coordinate-dependent testing flakiness, coupled with network intercepts for validation and mocks.

## Architecture Decisions

| Option | Tradeoff | Decision |
|--------|----------|----------|
| **Cypress Keyboard DnD** | Bypasses coordinates, but doesn't test physical mouse movements. | **Chosen**. Natively supported by `react-beautiful-dnd` WAI-ARIA controls. Highly robust. |
| **Deep-Cloning React State** | Slower performance on huge lists, but prevents accidental mutation. | **Chosen**. Crucial for clean state rollback when PUT API fails. |
| **Window Alert** | Simple and native, but less visually modern. | **Chosen**. Simplest way to satisfy requirement without installing UI toast libraries. |

## Data Flow

```text
[User Action: Drag Card] 
       │
       ├───► [Deep-Clone State & Mutate UI (Optimistic)]
       │
       └───► [Async PUT /candidates/:id]
                   │
                   ├──► [Success] ──► Keep UI
                   │
                   └──► [Failure] ──► [Rollback State] ──► [window.alert()]
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `frontend/package.json` | Modify | Add `cypress` as `devDependency`, and scripts for running cypress. |
| `frontend/cypress.config.js` | Create | Configure Cypress project settings and `baseUrl: 'http://localhost:3000'`. |
| `frontend/src/components/PositionDetails.js` | Modify | Propagate errors in `updateCandidateStep`. Implement state cloning and error rollback within `onDragEnd`. |
| `frontend/src/components/StageColumn.js` | Modify | Render column counters in card header: `{stage.title} ({stage.candidates.length})`. |
| `frontend/src/components/CandidateCard.js` | Modify | Add `data-testid="candidate-card"` for Cypress E2E targeting. |
| `frontend/cypress/e2e/position.cy.js` | Create | E2E tests verifying drag-and-drop, counters, reload persistence, and error rollback. |

## Interfaces / Contracts

### Frontend State and Error Rollback (`PositionDetails.js`)
```javascript
const updateCandidateStep = async (candidateId, applicationId, newStep) => {
    try {
        const response = await fetch(`http://localhost:3010/candidates/${candidateId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                applicationId: Number(applicationId),
                currentInterviewStep: Number(newStep)
            })
        });
        if (!response.ok) {
            throw new Error('Error updating candidate step');
        }
    } catch (error) {
        console.error('Error updating candidate step:', error);
        throw error; // Rethrow to trigger catch-block in onDragEnd
    }
};

const onDragEnd = async (result) => {
    const { source, destination } = result;
    if (!destination) return;

    // Preserve previous state deep copy
    const previousStages = stages.map(stage => ({
        ...stage,
        candidates: stage.candidates.map(cand => ({ ...cand }))
    }));

    // Clone for mutation
    const newStages = stages.map(stage => ({
        ...stage,
        candidates: [...stage.candidates]
    }));

    const sourceStage = newStages[source.droppableId];
    const destStage = newStages[destination.droppableId];
    const [movedCandidate] = sourceStage.candidates.splice(source.index, 1);
    destStage.candidates.splice(destination.index, 0, movedCandidate);

    setStages(newStages);

    try {
        await updateCandidateStep(movedCandidate.id, movedCandidate.applicationId, destStage.id);
    } catch (error) {
        setStages(previousStages);
        window.alert('Error updating candidate status. Restoring previous state.');
    }
};
```

### Cypress Drag and Drop Keyboard Helper (`position.cy.js`)
```javascript
// Keyboard event sequence to move card right
cy.get('[data-testid="candidate-card"]')
  .first()
  .focus()
  .trigger('keydown', { keyCode: 32, which: 32, force: true }) // Lift
  .wait(100) // Small wait for react-beautiful-dnd to transition
  .trigger('keydown', { keyCode: 39, which: 39, force: true }) // Move right
  .wait(100)
  .trigger('keydown', { keyCode: 32, which: 32, force: true }); // Drop
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| E2E | Drag and Drop Flow | Perform keyboard-based moves, verify that the intercepted `PUT` payload includes the correct step ID, and verify the columns card count. |
| E2E | Persistence on Reload | Perform a successful move, reload the page using `cy.reload()`, and verify the candidate card remains in the target column. |
| E2E | Rollback on Failure | Stub the `PUT` endpoint to return status `500`. Perform a drag-and-drop. Assert that `window.alert` was called, and that the card reverts to the original column. |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary.

## Migration / Rollout

No database migrations or feature flags required. Simple incremental code rollout.

## Open Questions

None.
