describe('Kanban Board E2E Tests', () => {
  beforeEach(() => {
    // Reset database state before each test
    cy.exec('pnpm --dir ../backend exec prisma db push --force-reset && node ../backend/dist/prisma/seed.js');
    // Intercept initial positions and candidates calls if needed, or let them hit real dev server
    cy.intercept('GET', '**/positions/1/interviewFlow').as('getFlow');
    cy.intercept('GET', '**/positions/1/candidates').as('getCandidates');
    cy.intercept('PUT', '**/candidates/*').as('updateCandidate');
  });

  it('should display the position title correctly', () => {
    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    // Verify the position title is displayed in the h2 heading
    cy.get('h2').should('have.text', 'Senior Full-Stack Engineer');
  });

  it('should display all stage columns with correct candidate counts', () => {
    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    // Verify all 3 stage columns exist with correct titles and counts
    cy.get('[data-rbd-droppable-id="0"]').find('.card-header')
      .should('contain.text', 'Initial Screening (1)');
    cy.get('[data-rbd-droppable-id="1"]').find('.card-header')
      .should('contain.text', 'Technical Interview (2)');
    cy.get('[data-rbd-droppable-id="2"]').find('.card-header')
      .should('contain.text', 'Manager Interview (0)');
  });

  it('should place candidate cards in the correct initial columns', () => {
    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    // Carlos García should be in Initial Screening (droppable 0)
    cy.get('[data-rbd-droppable-id="0"]').find('[data-testid="candidate-card"]')
      .should('contain.text', 'Carlos García');

    // John Doe and Jane Smith should be in Technical Interview (droppable 1)
    cy.get('[data-rbd-droppable-id="1"]').find('[data-testid="candidate-card"]')
      .should('contain.text', 'John Doe');
    cy.get('[data-rbd-droppable-id="1"]').find('[data-testid="candidate-card"]')
      .should('contain.text', 'Jane Smith');

    // Manager Interview (droppable 2) should have no candidate cards
    cy.get('[data-rbd-droppable-id="2"]').find('[data-testid="candidate-card"]')
      .should('not.exist');
  });

  it('should successfully drag and drop a candidate using keyboard and persist the change', () => {
    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    // Get the initial candidate counts for column 0 and column 1
    cy.get('[data-rbd-droppable-id="0"]').find('.card-header').then(($header0) => {
      const match0 = $header0.text().match(/\((\d+)\)/);
      const count0 = match0 ? parseInt(match0[1], 10) : 0;

      cy.get('[data-rbd-droppable-id="1"]').find('.card-header').then(($header1) => {
        const match1 = $header1.text().match(/\((\d+)\)/);
        const count1 = match1 ? parseInt(match1[1], 10) : 0;

        const sourceCol = count0 > 0 ? '0' : '1';
        const destCol = count0 > 0 ? '1' : '0';
        const keyCode = count0 > 0 ? 39 : 37; // 39 is right, 37 is left
        const sourceCount = count0 > 0 ? count0 : count1;
        const destCount = count0 > 0 ? count1 : count0;

        // Perform drag-and-drop of the first card from source column to destination column
        cy.get(`[data-rbd-droppable-id="${sourceCol}"]`).find('[data-testid="candidate-card"]').first().as('card');
        
        cy.get('@card')
          .focus()
          .trigger('keydown', { keyCode: 32, which: 32, force: true }) // Lift
          .wait(200)
          .trigger('keydown', { keyCode: keyCode, which: keyCode, force: true }) // Move
          .wait(200)
          .trigger('keydown', { keyCode: 32, which: 32, force: true }) // Drop
          .wait(200);

        // Verify PUT request was triggered and correct payload was sent
        cy.wait('@updateCandidate').its('request.body').should('have.property', 'currentInterviewStep');

        // Check that column counters updated in the UI
        cy.get(`[data-rbd-droppable-id="${sourceCol}"]`).find('.card-header')
          .should('contain.text', `(${sourceCount - 1})`);
        cy.get(`[data-rbd-droppable-id="${destCol}"]`).find('.card-header')
          .should('contain.text', `(${destCount + 1})`);
      });
    });
  });

  it('should persist candidate position after page reload', () => {
    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    cy.get('[data-rbd-droppable-id="0"]').find('.card-header').then(($header0) => {
      const match0 = $header0.text().match(/\((\d+)\)/);
      const count0 = match0 ? parseInt(match0[1], 10) : 0;

      const sourceCol = count0 > 0 ? '0' : '1';
      const destCol = count0 > 0 ? '1' : '0';
      const keyCode = count0 > 0 ? 39 : 37;

      // Find the candidate card's name we want to move
      cy.get(`[data-rbd-droppable-id="${sourceCol}"]`).find('[data-testid="candidate-card"]').first().then(($card) => {
        const candidateName = $card.find('.card-title').text();

        // Perform drag-and-drop
        cy.wrap($card)
          .focus()
          .trigger('keydown', { keyCode: 32, which: 32, force: true })
          .wait(200)
          .trigger('keydown', { keyCode: keyCode, which: keyCode, force: true })
          .wait(200)
          .trigger('keydown', { keyCode: 32, which: 32, force: true })
          .wait(200);

        cy.wait('@updateCandidate');

        // Reload the page
        cy.reload();
        cy.wait(['@getFlow', '@getCandidates']);

        // Candidate should now be in destination column and not source column
        cy.get(`[data-rbd-droppable-id="${destCol}"]`).find('[data-testid="candidate-card"]')
          .should('contain.text', candidateName);
      });
    });
  });

  it('should rollback UI state and trigger window.alert when API call fails', () => {
    // Intercept PUT requests with status 500
    cy.intercept('PUT', '**/candidates/*', {
      statusCode: 500,
      body: { error: 'Internal Server Error' }
    }).as('updateCandidateFail');

    // Intercept window.alert
    const alertStub = cy.stub();
    cy.on('window:alert', alertStub);

    cy.visit('/positions/1');
    cy.wait(['@getFlow', '@getCandidates']);

    cy.get('[data-rbd-droppable-id="0"]').find('.card-header').then(($header0) => {
      const match0 = $header0.text().match(/\((\d+)\)/);
      const count0 = match0 ? parseInt(match0[1], 10) : 0;

      const sourceCol = count0 > 0 ? '0' : '1';
      const keyCode = count0 > 0 ? 39 : 37;

      cy.get(`[data-rbd-droppable-id="${sourceCol}"]`).find('[data-testid="candidate-card"]').first().then(($card) => {
        const candidateName = $card.find('.card-title').text();

        // Perform drag-and-drop
        cy.wrap($card)
          .focus()
          .trigger('keydown', { keyCode: 32, which: 32, force: true })
          .wait(200)
          .trigger('keydown', { keyCode: keyCode, which: keyCode, force: true })
          .wait(200)
          .trigger('keydown', { keyCode: 32, which: 32, force: true })
          .wait(200);

        cy.wait('@updateCandidateFail');

        // Assert alert was called with the correct message
        cy.wrap(alertStub).should('have.been.calledWith', 'Error updating candidate status. Restoring previous state.');

        // Assert that card reverted back to source column
        cy.get(`[data-rbd-droppable-id="${sourceCol}"]`).find('[data-testid="candidate-card"]')
          .should('contain.text', candidateName);
      });
    });
  });
});
