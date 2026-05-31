/// <reference types="cypress" />

describe('Contacts Page E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/contacts');
    cy.waitForBlazor();
  });

  it('should satisfy the contacts page contract', () => {
    cy.url().should('eq', Cypress.config().baseUrl + '/contacts');
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1').should('contain.text', 'Contact Us');

    cy.get('section[aria-labelledby="contact-info-heading"]').within(() => {
      cy.get('#contact-info-heading').should('contain.text', 'Get in Touch');
      cy.contains('Have questions or need assistance?').should('exist');
      cy.contains('info@bankprofiles.com').should('exist');
      cy.contains('+1-800-BANK-INFO').should('exist');
      cy.contains('123 Finance Street, New York, NY 10001').should('exist');
      cy.contains('Monday - Friday: 9:00 AM - 6:00 PM EST').should('exist');
    });

    cy.get('aside').within(() => {
      cy.contains('Quick Links').should('exist');
      cy.contains('a', 'Browse Banks').should('have.attr', 'href').and('include', '/banks');
      cy.contains('a', 'Compare Ratings').should('have.attr', 'href').and('include', '/ratings');
      cy.contains('a', 'About Us').should('have.attr', 'href').and('include', '/about');
      cy.contains('Note:').should('exist');
      cy.contains('within 24 hours during business days').should('exist');
    });

    cy.assertFooterLinks(['Banks', 'Ratings', 'Contacts', 'About', 'Feedback', 'Metric Suggestions']);
  });
});
