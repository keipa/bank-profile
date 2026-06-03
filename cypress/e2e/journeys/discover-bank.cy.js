/// <reference types="cypress" />

describe('Journey: Discover Bank', { testIsolation: false }, () => {
  // User discovers a bank from home → banks list → bank detail
  let discoveredBank;

  before(function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/');
    cy.waitForBlazor();
  });

  it('should navigate from home to banks via country card', () => {
    cy.get('.country-glass-card').first().click();
    cy.waitForBlazor();
    cy.location('pathname').should('include', '/banks');
  });

  it('should display bank cards on the banks page', () => {
    cy.get('.glass-card').should('have.length.at.least', 1);
    cy.get('.glass-card a[aria-label^="View details for"]')
      .first()
      .invoke('attr', 'href')
      .then((href) => {
        discoveredBank = href;
      });
  });

  it('should navigate to bank detail by clicking a bank card', () => {
    cy.get('.glass-card a[aria-label^="View details for"]').first().click();
    cy.waitForBlazor();
    cy.location('pathname').should('eq', discoveredBank);
  });

  it('should display bank detail page with tabs', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('[data-testid="bank-detail-tablist"]').should('exist');
    cy.get('[data-testid="bank-detail-tabpanel"]').should('exist');
  });

  it('should navigate back to banks list', () => {
    cy.go('back');
    cy.waitForBlazor();
    cy.location('pathname').should('include', '/banks');
  });
});
