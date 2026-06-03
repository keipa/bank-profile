/// <reference types="cypress" />

describe('Journey: Rating Navigation', { testIsolation: false }, () => {
  // User views ratings table and navigates to a bank detail from it

  before(function () {
    cy.request({ url: '/ratings', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/ratings');
    cy.waitForBlazor();
    cy.get('table[aria-label="Bank ratings comparison table"]').should('be.visible');
  });

  it('should display ratings table with bank entries', () => {
    cy.get('tbody tr').should('have.length.at.least', 1);
  });

  it('should have bank detail links in the table', () => {
    cy.get('a[aria-label^="View details for"]')
      .first()
      .should('have.attr', 'href')
      .and('match', /^\/[a-z]{2}(?:-[a-z]{2})?\/[a-z0-9\-_]+$/i);
  });

  it('should navigate to bank detail from the ratings table', () => {
    cy.get('a[aria-label^="View details for"]')
      .first()
      .invoke('attr', 'href')
      .then((href) => {
        cy.get('a[aria-label^="View details for"]').first().click();
        cy.waitForBlazor();
        cy.location('pathname').should('eq', href);
        cy.get('main, [role="main"]').should('exist');
      });
  });

  it('should navigate back to ratings', () => {
    cy.go('back');
    cy.waitForBlazor();
    cy.location('pathname').should('eq', '/ratings');
    cy.get('table[aria-label="Bank ratings comparison table"]').should('be.visible');
  });
});
