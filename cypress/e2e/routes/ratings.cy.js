/// <reference types="cypress" />

describe('Route: Ratings (/ratings)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/ratings', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/ratings');
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: '/ratings', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1, h2').first().invoke('text').should('match', /rating/i);
  });

  it('should display ratings comparison table', () => {
    cy.get('table[aria-label="Bank ratings comparison table"]').should('be.visible');
    cy.get('thead th').should('have.length.at.least', 2);
    cy.get('tbody tr').should('have.length.at.least', 1);
  });

  it('should have bank detail links from the table', () => {
    cy.get('a[aria-label^="View details for"]')
      .first()
      .should('have.attr', 'href')
      .and('match', /^\/[a-z]{2}(?:-[a-z]{2})?\/[a-z0-9\-_]+$/i);
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
