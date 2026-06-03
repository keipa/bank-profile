/// <reference types="cypress" />

describe('Resilience: Rate Limit Page', () => {
  it('should render the rate-limit-exceeded page without crashing', function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/rate-limit-exceeded', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('.card.border-warning').should('exist');
    cy.get('h4, h5, .alert-heading').should('exist');
  });

  it('should display informative messaging on rate limit page', function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/rate-limit-exceeded', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('.card-body').invoke('text').should('contain', 'Too Many Requests');
  });
});

describe('Resilience: Invalid Route Behavior', () => {
  const invalidRoutes = [
    '/bank/',
    '/banks?country=INVALID_COUNTRY_XYZ',
    '/uk/'
  ];

  invalidRoutes.forEach((route) => {
    it(`should return non-500 for invalid route "${route}"`, function () {
      cy.request({ url: route, failOnStatusCode: false }).then((response) => {
        if (response.status === 429) { this.skip(); return; }
        expect(response.status).to.be.lessThan(500);
      });
    });
  });
});
