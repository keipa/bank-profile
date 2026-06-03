/// <reference types="cypress" />

describe('Route: Contacts (/contacts)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/contacts', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/contacts');
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', function () {
    cy.request({ url: '/contacts', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1').should('contain.text', 'Contact');
  });

  it('should display contact information section', () => {
    cy.get('section[aria-labelledby="contact-info-heading"]').should('exist');
  });

  it('should display quick links aside', () => {
    cy.get('aside').should('exist');
    cy.get('aside').contains('Quick Links').should('exist');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
