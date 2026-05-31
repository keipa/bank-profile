/// <reference types="cypress" />

describe('About Page E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/about');
    cy.waitForBlazor();
  });

  it('should satisfy the about page contract', () => {
    cy.url().should('eq', Cypress.config().baseUrl + '/about');
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1').should('contain.text', 'About Bank Profiles');

    cy.get('section[aria-labelledby="mission-heading"]').within(() => {
      cy.get('#mission-heading').should('contain.text', 'Our Mission');
      cy.contains('provide comprehensive, unbiased information').should('exist');
    });

    cy.get('article').contains('Data Sources').should('exist');
    cy.get('article').contains('Rating System').should('exist');
    cy.contains('Financial Strength & Stability').should('exist');
    cy.contains('Customer Service Quality').should('exist');
    cy.contains('Key Features').should('exist');
    cy.contains('Comprehensive Ratings').should('exist');
    cy.contains('Advanced Search').should('exist');
    cy.contains('Mobile Responsive').should('exist');
    cy.contains('Disclaimer').should('exist');
    cy.contains('for educational purposes only').should('exist');

    cy.assertFooterLinks(['Banks', 'Ratings', 'Contacts', 'About', 'Feedback', 'Metric Suggestions']);
    });
});
