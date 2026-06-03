/// <reference types="cypress" />

describe('Resilience: Legacy Redirect (/bank/{code} -> /{country}/{code})', { testIsolation: false }, () => {
  // The app uses BankRedirect.razor with NavigationManager to redirect
  // /bank/{BankCode} to /{CountryCode}/{BankCode}

  let discoveredCode;
  let expectedCountry;

  before(function () {
    // Discover a valid bank to test the redirect
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/banks');
    cy.waitForBlazor();
    cy.get('.glass-card a[aria-label^="View details for"]')
      .first()
      .invoke('attr', 'href')
      .then((href) => {
        const match = href.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\/([a-z0-9\-_]+)$/i);
        expect(match, `discovered bank href: ${href}`).to.not.be.null;
        expectedCountry = match[1];
        discoveredCode = match[2];
      });
  });

  it('should redirect /bank/{code} to /{country}/{code}', () => {
    // Visit the legacy route - Blazor NavigationManager handles the redirect
    cy.visit(`/bank/${discoveredCode}`, { failOnStatusCode: false });
    cy.waitForBlazor();
    // Should end up at the canonical route
    cy.location('pathname').should('eq', `/${expectedCountry}/${discoveredCode}`);
  });

  it('should render bank detail content after redirect', () => {
    cy.get('main, [role="main"]').should('exist');
    cy.get('[data-testid="bank-detail-tablist"]').should('exist');
  });

  it('should handle legacy redirect for non-existent bank gracefully', () => {
    cy.visit('/bank/nonexistent-bank-xyz-999', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('main, [role="main"]').should('exist');
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
