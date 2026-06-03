/// <reference types="cypress" />

describe('Route: Rate Bank (/{country}/{code}/rate)', { testIsolation: false }, () => {
  let rateHref;

  before(function () {
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    // Discover a valid bank at runtime, then navigate to its /rate page
    cy.visit('/banks');
    cy.waitForBlazor();
    cy.get('.glass-card a[aria-label^="View details for"]')
      .first()
      .invoke('attr', 'href')
      .then((href) => {
        rateHref = `${href}/rate`;
        cy.visit(rateHref, { failOnStatusCode: false });
        cy.waitForBlazor();
      });
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: rateHref, failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark', () => {
    cy.get('main, [role="main"]').should('exist');
  });

  it('should have a non-empty document title', () => {
    cy.title().should('not.be.empty');
  });

  it('should display rating form or content', () => {
    cy.get('form, [data-testid="rate-form"], .rating-form, h1, h2').should('exist');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
