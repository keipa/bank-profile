/// <reference types="cypress" />

describe('Navigation and Global Features E2E Tests', () => {
  const secondaryLinks = [
    { text: 'Banks', url: '/banks' },
    { text: 'Ratings', url: '/ratings' },
    { text: 'Contacts', url: '/contacts' },
    { text: 'About', url: '/about' },
    { text: 'Feedback', url: '/feedback' },
    { text: 'Metric Suggestions', url: '/metric-suggestions' }
  ];

  beforeEach(() => {
    cy.visit('/');
    cy.waitForBlazor();
  });

  it('should keep the main navigation minimal', () => {
    cy.get('header nav[aria-label="Main navigation"]').within(() => {
      cy.contains('Home').should('exist');
      cy.contains('Submit Bank').should('exist');
      cy.contains('Banks').should('not.exist');
      cy.contains('Ratings').should('not.exist');
      cy.contains('Contacts').should('not.exist');
      cy.contains('About').should('not.exist');
      cy.contains('Feedback').should('not.exist');
      cy.contains('Metric Suggestions').should('not.exist');
    });
  });

  it('should keep footer links reachable from primary pages', () => {
    const assertFooter = () => {
      cy.get('footer nav[aria-label="Secondary navigation"]').should('be.visible');
      secondaryLinks.forEach((link) => {
        const hrefPattern = new RegExp(`(^|/)${link.url.replace(/^\//, '')}$`);
        cy.get('footer').contains('a', link.text).invoke('attr', 'href').should('match', hrefPattern);
      });
    };

    assertFooter();

    cy.get('footer').contains('a', 'Banks').click();
    cy.waitForBlazor();
    cy.url().should('include', '/banks');
    assertFooter();

    cy.get('footer').contains('a', 'Ratings').click();
    cy.waitForBlazor();
    cy.url().should('include', '/ratings');
    assertFooter();

    cy.get('header nav[aria-label="Main navigation"]').contains('Submit Bank').click();
    cy.waitForBlazor();
    cy.url().should('include', '/submit-bank');
    assertFooter();
  });
});
