/// <reference types="cypress" />

describe('Journey: Bank Detail Inspection', { testIsolation: false }, () => {
  // User opens a bank detail and interacts with tabs
  let bankHref;

  before(function () {
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/banks');
    cy.waitForBlazor();
    cy.get('.glass-card a[aria-label^="View details for"]')
      .first()
      .invoke('attr', 'href')
      .then((href) => {
        bankHref = href;
        cy.visit(bankHref);
        cy.waitForBlazor();
      });
  });

  it('should display at least 2 tabs', () => {
    cy.get('[data-testid="bank-detail-tablist"] [role="tab"]')
      .should('have.length.at.least', 2);
  });

  it('should show one active tab with aria-selected=true', () => {
    cy.get('[role="tab"][aria-selected="true"]').should('have.length', 1);
  });

  it('should switch tab panel content when clicking another tab', () => {
    cy.get('[role="tab"][aria-selected="true"]')
      .invoke('attr', 'aria-controls')
      .then((activePanel) => {
        // Click a different tab
        cy.get('[role="tab"][aria-selected="false"]').first().click();
        cy.waitForBlazor();

        // New tab should now be active
        cy.get('[role="tab"][aria-selected="true"]')
          .invoke('attr', 'aria-controls')
          .should('not.eq', activePanel);
      });
  });

  it('should keep URL stable during tab switches', () => {
    cy.location('pathname').should('eq', bankHref);
  });

  it('should have navigation back to banks list', () => {
    // The footer link uses href="banks" (relative, rendered by Blazor NavLink)
    cy.get('a[href="banks"], a[href="/banks"]').should('have.length.at.least', 1);
  });
});
