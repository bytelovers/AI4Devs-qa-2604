# Candidate Stage Management Specification

## Purpose

Define the requirements for managing candidate recruitment stages, ensuring UI state and backend data consistency with reliable error rollback handling.

## Requirements

### Requirement: Stage Update Error Rollback

If updating the candidate's stage fails, the UI MUST revert the card to its original stage and display an error alert.

#### Scenario: Rollback stage change on update failure

- GIVEN a candidate card is in the 'Applied' stage column
- WHEN the user drags the candidate card to the 'Interviewing' stage column and the API request fails
- THEN the candidate card MUST be returned to the 'Applied' stage column
- AND the system MUST display an error alert notification to the user
