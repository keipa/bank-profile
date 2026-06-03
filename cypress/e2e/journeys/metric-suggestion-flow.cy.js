/// <reference types="cypress" />

describe('Journey: Metric Suggestion Flow', { testIsolation: false }, () => {
  // Tests the metric suggestion form interaction without submitting

  before(function () {
    cy.request({ url: '/metric-suggestions', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/metric-suggestions');
    cy.waitForBlazor();
  });

  it('should reach metric suggestions from footer', () => {
    cy.visit('/');
    cy.waitForBlazor();
    cy.get('footer').contains('a', 'Metric Suggestions').click();
    cy.waitForBlazor();
    cy.location('pathname').should('eq', '/metric-suggestions');
  });

  it('should have metric selector disabled initially', () => {
    cy.visit('/metric-suggestions');
    cy.waitForBlazor();
    cy.get('#categorySelector').should('have.value', '');
    cy.get('#metricSelector').should('be.disabled');
  });

  it('should enable metric selector when category is chosen', () => {
    cy.get('#categorySelector').select('fees');
    cy.get('#metricSelector').should('not.be.disabled');
    cy.get('#metricSelector option').should('have.length.greaterThan', 1);
  });

  it('should update metric options when category changes', () => {
    cy.get('#categorySelector').select('systems');
    cy.get('#metricSelector').should('not.be.disabled').and('have.value', '');
    cy.get('#metricSelector option').should('have.length.greaterThan', 1);
  });

  it('should have explanation field and submit button available', () => {
    cy.get('#explanation').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });
});
