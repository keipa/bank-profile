/// <reference types="cypress" />

describe('Bank Detail Page E2E Tests', { testIsolation: false }, () => {
  const bank = { country: 'uk', code: 'bank-alpha' };
  const canonicalRoute = `/${bank.country}/${bank.code}`;

  const visitBankDetail = () => {
    cy.visit(canonicalRoute, { retryOnStatusCodeFailure: true, retryOnNetworkFailure: true });
    cy.waitForBlazor();
    cy.location('pathname').should('eq', canonicalRoute);
  };

  before(function () {
    cy.request({ url: canonicalRoute, failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }

      cy.viewport(1280, 720);
      visitBankDetail();
    });
  });

  describe('Page Load and Contracts', () => {
    it('should honor canonical route and document contracts', () => {
      cy.get('main, [role="main"]').should('exist');
      cy.title().should('not.be.empty');
      cy.get('[role="alert"]').should('not.exist');
    });

    it('should keep tablist and tabpanel contracts aligned', () => {
      cy.get('[data-testid="bank-detail-tablist"]')
        .should('have.attr', 'role', 'tablist')
        .within(() => {
          cy.get('[role="tab"]').should('have.length.at.least', 2).each(($tab) => {
            cy.wrap($tab)
              .should('have.attr', 'id')
              .and('match', /^tab-/);
            cy.wrap($tab)
              .should('have.attr', 'aria-controls')
              .and('match', /^panel-/);
          });
        });

      cy.get('[data-testid="bank-detail-tabpanel"]')
        .should('have.attr', 'role', 'tabpanel')
        .and('have.attr', 'id')
        .and('match', /^panel-/);

      cy.get('[role="tab"][aria-selected="true"]')
        .should('have.length', 1)
        .invoke('attr', 'aria-controls')
        .then((panelId) => {
          cy.get('[data-testid="bank-detail-tabpanel"]').should('have.attr', 'id', panelId);
        });
    });
  });

  describe('Tab Behavior', () => {
    it('should expose demo tab button contract', () => {
      cy.get('[data-testid="bank-detail-tab-demo"]')
        .should('exist')
        .and('have.attr', 'role', 'tab')
        .and('have.attr', 'aria-controls', 'panel-demo');
    });
  });

  describe('Accessibility and Responsiveness', () => {
    it('should expose headings, tab semantics, and keyboard focusability', () => {
      cy.get('h1, h2').should('have.length.at.least', 1);
      cy.get('[data-testid="bank-detail-tablist"]').should('have.attr', 'role', 'tablist');
      cy.get('[data-testid="bank-detail-tablist"] [role="tab"]').should('have.length.at.least', 2);
      cy.get('[data-testid="bank-detail-tablist"] [role="tab"]').first().focus();
      cy.focused().should('have.attr', 'role', 'tab');
    });

    it('should remain usable on mobile viewport', () => {
      cy.viewport(375, 667);
      cy.get('[data-testid="bank-detail-tablist"]').should('exist');
      cy.get('[data-testid="bank-detail-tabpanel"]').should('exist');
    });

    it('should remain usable on tablet viewport', () => {
      cy.viewport(768, 1024);
      cy.get('[data-testid="bank-detail-tablist"]').should('exist');
      cy.get('[data-testid="bank-detail-tabpanel"]').should('exist');
    });
  });

  describe('Performance', () => {
    it('should record a navigation performance entry', () => {
      cy.window().then((win) => {
        const navigationEntry = win.performance.getEntriesByType('navigation')[0];
        expect(navigationEntry).to.exist;
        expect(navigationEntry.duration).to.be.lessThan(5000);
      });
    });
  });
});
