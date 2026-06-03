/// <reference types="cypress" />

describe('Route: About (/about)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/about', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/about');
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: '/about', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1').should('contain.text', 'About Bank Profiles');
  });

  it('should display mission section', () => {
    cy.get('section[aria-labelledby="mission-heading"]').should('exist');
    cy.get('#mission-heading').should('contain.text', 'Our Mission');
  });

  it('should display key feature information', () => {
    cy.contains('Key Features').should('exist');
    cy.contains('Disclaimer').should('exist');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
