/// <reference types="cypress" />

describe('Route: Metric Suggestions (/metric-suggestions)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/metric-suggestions', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/metric-suggestions', { failOnStatusCode: false });
    cy.waitForBlazor();
  });

  it('should return a successful HTTP status', () => {
    cy.request({ url: '/metric-suggestions', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark and heading', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('h1, h2').first().invoke('text').should('not.be.empty');
  });

  it('should display the metric suggestion form controls', () => {
    cy.get('#categorySelector').should('exist');
    cy.get('#metricSelector').should('exist');
    cy.get('#explanation').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });

  it('should have metric selector disabled until category is chosen', () => {
    cy.get('#metricSelector').should('be.disabled');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
