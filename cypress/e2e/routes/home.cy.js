/// <reference types="cypress" />

describe('Route: Home (/)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/');
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1').should('contain.text', 'Welcome to Bank Profiles');
  });

  it('should have a valid document title', () => {
    cy.title().should('not.be.empty');
  });

  it('should render country cards for navigation', () => {
    cy.get('.country-glass-card').should('have.length.at.least', 1);
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
