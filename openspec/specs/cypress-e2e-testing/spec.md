# Cypress E2E Testing Specification

## Purpose

Define E2E testing specifications using Cypress to verify the functional integrity of the recruitment positions board, including drag-and-drop operations, column card counters, data persistence, and API failure rollbacks.

## Requirements

### Requirement: E2E Verification of Position Board

The test suite MUST verify candidate card interactions and layout consistency using Cypress.

#### Scenario: Verify drag-and-drop stage updates

- GIVEN a candidate board with column counters displayed
- WHEN the user moves a candidate card from a source column to a destination column using keyboard controls (Space to lift, Arrow to move, Space to drop)
- THEN the API update payload MUST include a valid `currentInterviewStep` property
- AND the source column counter MUST decrement by one
- AND the destination column counter MUST increment by one

#### Scenario: Verify reload persistence of stage

- GIVEN a candidate card successfully moved to a new column
- WHEN the user reloads the page
- THEN the candidate card MUST remain in the destination column

#### Scenario: Verify rollback on API failure

- GIVEN the candidate update API is mocked to return a 500 error
- WHEN the user moves a card from one column to another
- THEN the system MUST trigger a window alert with the error message
- AND the candidate card MUST revert to the original source column
