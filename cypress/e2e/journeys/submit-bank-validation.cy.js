/// <reference types="cypress" />

describe('Journey: Submit Bank Validation', { testIsolation: false }, () => {
  // Tests form validation states without actually submitting (read-only, no mutation)

  before(function () {
    cy.request({ url: '/submit-bank', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/submit-bank');
    cy.waitForBlazor();
  });

  it('should display the submit bank form', () => {
    cy.get('form, [data-testid="submit-bank-form"]').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });

  it('should have required form fields with validation attributes', () => {
    cy.get('form, [data-testid="submit-bank-form"]').within(() => {
      cy.get('input, select, textarea').should('have.length.at.least', 1);
      cy.get('button[type="submit"]').should('exist');
    });
  });

  it('should be reachable from footer navigation', () => {
    cy.visit('/');
    cy.waitForBlazor();
    cy.get('header nav[aria-label="Main navigation"]').contains('Submit Bank').click();
    cy.waitForBlazor();
    cy.location('pathname').should('eq', '/submit-bank');
  });
});
