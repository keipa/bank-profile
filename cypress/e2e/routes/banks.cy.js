/// <reference types="cypress" />

describe('Route: Banks (/banks)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/banks');
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1, h2').first().invoke('text').should('match', /banks/i);
  });

  it('should display search and filter controls', () => {
    cy.get('#bank-search').should('exist');
    cy.get('#country-filter').should('exist');
  });

  it('should display at least one country section with bank cards', () => {
    cy.get('.country-section').should('have.length.at.least', 1);
    cy.get('.glass-card').should('have.length.at.least', 1);
  });

  it('should have bank detail links with canonical route pattern', () => {
    cy.get('.glass-card a[aria-label^="View details for"]')
      .first()
      .should('have.attr', 'href')
      .and('match', /^\/[a-z]{2}(-[a-z]{2})?\/[a-z0-9\-_]+$/i);
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
