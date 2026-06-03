/// <reference types="cypress" />

describe('Journey: Footer Navigation', () => {
  // Tests that all secondary pages are reachable from the footer

  const footerLinks = [
    { text: 'Banks', path: '/banks' },
    { text: 'Ratings', path: '/ratings' },
    { text: 'Contacts', path: '/contacts' },
    { text: 'About', path: '/about' },
    { text: 'Feedback', path: '/feedback' },
    { text: 'Metric Suggestions', path: '/metric-suggestions' }
  ];

  beforeEach(function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); }
    });
  });

  footerLinks.forEach((link) => {
    it(`should navigate to ${link.text} (${link.path}) from footer`, () => {
      cy.visit('/', { failOnStatusCode: false });
      cy.waitForBlazor();
      cy.get('footer').contains('a', link.text).click();
      cy.waitForBlazor();
      cy.location('pathname').should('eq', link.path);
      cy.get('main, [role="main"]').should('exist');
    });
  });
});
