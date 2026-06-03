/// <reference types="cypress" />

describe('Route: Submit Bank (/submit-bank)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/submit-bank', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/submit-bank', { failOnStatusCode: false });
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', () => {
    cy.request({ url: '/submit-bank', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1, h2').first().invoke('text').should('not.be.empty');
  });

  it('should display a submission form', () => {
    cy.get('form, [data-testid="submit-bank-form"]').should('exist');
  });

  it('should have required form fields', () => {
    cy.get('input, select, textarea').should('have.length.at.least', 1);
  });

  it('should have a submit button', () => {
    cy.get('button[type="submit"]').should('exist');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
