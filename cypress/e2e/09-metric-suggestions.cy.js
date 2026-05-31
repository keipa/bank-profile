/// <reference types="cypress" />

describe('Metric Suggestions Page E2E Tests', () => {
  const feeCategory = 'fees';
  const feeMetric = 'incomingDomesticPercent';

  const visitMetricSuggestions = () => {
    cy.visit('/metric-suggestions');
    cy.waitForBlazor();
  };

  it('should be reachable from navigation', () => {
    cy.visit('/');
    cy.waitForBlazor();

    cy.get('footer').contains('a', 'Metric Suggestions').should('be.visible').click();
    cy.waitForBlazor();

    cy.url().should('include', '/metric-suggestions');
  });

  it('should load the metric suggestion form', () => {
    visitMetricSuggestions();

    cy.url().should('include', '/metric-suggestions');
    cy.get('#categorySelector').should('exist');
    cy.get('#metricSelector').should('exist').and('be.disabled');
    cy.get('#explanation').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });

  it('should enable the metric selector and refresh options after category changes', () => {
    visitMetricSuggestions();

    cy.get('#categorySelector').should('have.value', '');
    cy.get('#metricSelector').should('be.disabled').and('have.value', '');

    cy.get('#categorySelector').select(feeCategory);
    cy.get('#metricSelector').should('not.be.disabled').and('have.value', '');
    cy.get('#metricSelector option').should('have.length.greaterThan', 1);
    cy.get('#metricSelector option').should(($options) => {
      const values = [...$options].map((option) => option.value);
      expect(values).to.include(feeMetric);
    });

    cy.get('#metricSelector').select(feeMetric);
    cy.get('#metricSelector').should('have.value', feeMetric);

    cy.get('#categorySelector').select('systems');
    cy.get('#metricSelector').should('not.be.disabled').and('have.value', '');
    cy.get('#metricSelector option').should(($options) => {
      const values = [...$options].map((option) => option.value);
      expect(values).to.not.include(feeMetric);
      expect(values).to.include('swiftAvailable');
    });
  });
});
