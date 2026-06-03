/// <reference types="cypress" />

describe('Route: Bank Detail (/{country}/{code})', { testIsolation: false }, () => {
  let bankHref;

  before(function () {
    cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    // Discover a valid bank at runtime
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

  it('should return a successful HTTP status', function () {
    cy.request({ url: bankHref, failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
      expect(response.status).to.be.within(200, 399);
    });
  });

  it('should render main landmark', () => {
    cy.get('main, [role="main"]').should('exist');
  });

  it('should have a non-empty document title', () => {
    cy.title().should('not.be.empty');
  });

  it('should display tab navigation with role=tablist', () => {
    cy.get('[data-testid="bank-detail-tablist"]')
      .should('have.attr', 'role', 'tablist')
      .within(() => {
        cy.get('[role="tab"]').should('have.length.at.least', 2);
      });
  });

  it('should display a visible tab panel', () => {
    cy.get('[data-testid="bank-detail-tabpanel"]')
      .should('have.attr', 'role', 'tabpanel')
      .and('be.visible');
  });

  it('should have canonical URL matching discovered path', () => {
    cy.location('pathname').should('eq', bankHref);
  });

  it('should not display error alerts', () => {
    cy.get('[role="alert"]').should('not.exist');
  });
});
