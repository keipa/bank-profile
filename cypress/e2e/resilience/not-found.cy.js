/// <reference types="cypress" />

describe('Resilience: 404 Not Found Handling', () => {
  const assertNoBlazorError = () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  };

  it('should handle non-existent routes gracefully', function () {
    cy.request({ url: '/this-route-definitely-does-not-exist-xyz', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/this-route-definitely-does-not-exist-xyz', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('main, [role="main"]').should('exist');
    assertNoBlazorError();
  });

  it('should handle non-existent bank detail routes', function () {
    cy.request({ url: '/uk/nonexistent-bank-xyz-999', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/uk/nonexistent-bank-xyz-999', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('main, [role="main"]').should('exist');
    assertNoBlazorError();
  });

  it('should return a non-500 status for invalid country code', function () {
    cy.request({ url: '/zz/some-bank', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.lessThan(500);
    });
  });

  it('should return a non-500 status for the /not-found page', function () {
    cy.request({ url: '/not-found', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.lessThan(500);
    });
  });
});
