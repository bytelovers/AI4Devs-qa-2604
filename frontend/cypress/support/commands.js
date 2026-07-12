// Custom Cypress commands for Kanban board E2E tests

Cypress.Commands.add('getColumnCount', (droppableId) => {
  return cy.get(`[data-rbd-droppable-id="${droppableId}"]`)
    .find('.card-header')
    .invoke('text')
    .then((text) => {
      const match = text.match(/\((\d+)\)/);
      return match ? parseInt(match[1], 10) : 0;
    });
});

Cypress.Commands.add(
  'keyboardDnd',
  { prevSubject: 'element' },
  (subject, keyCode) => {
    cy.wrap(subject)
      .focus()
      .trigger('keydown', { keyCode: 32, which: 32, force: true })
      .wait(200)
      .trigger('keydown', { keyCode, which: keyCode, force: true })
      .wait(200)
      .trigger('keydown', { keyCode: 32, which: 32, force: true })
      .wait(200);
  }
);
