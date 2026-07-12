# Cypress E2E Testing Specification

## Purpose

Define E2E testing specifications using Cypress to verify the functional integrity of the recruitment positions board, including drag-and-drop operations, column card counters, data persistence, and API failure rollbacks.

## Requirements

### Requirement: E2E Verification of Position Board

The test suite MUST verify candidate card interactions and layout consistency using Cypress.

#### Scenario: Verify drag-and-drop stage updates

- GIVEN a candidate board with column counters displayed
- WHEN the user moves a candidate card from 'Applied' to 'Interviewing' stage
- THEN the API update payload MUST target the 'Interviewing' stage
- AND the column counters MUST update correctly

#### Scenario: Verify reload persistence of stage

- GIVEN a candidate card successfully moved to 'Interviewing' stage
- WHEN the user reloads the page
- THEN the candidate card MUST remain in the 'Interviewing' column

#### Scenario: Verify rollback on API failure

- GIVEN the candidate update API is mocked to return a 500 error
- WHEN the user moves a card from 'Applied' to 'Interviewing'
- THEN the system MUST trigger a window alert with the error message
- AND the candidate card MUST revert to the 'Applied' column
