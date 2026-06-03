/// <reference types="cypress" />

describe('Quality: Keyboard Navigation', () => {
  // Tests keyboard accessibility on critical pages

  describe('Home page keyboard navigation', { testIsolation: false }, () => {
    before(function () {
      cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
        if (response.status === 429) { this.skip(); return; }
      });
      cy.visit('/');
      cy.waitForBlazor();
    });

    it('should have a skip link as first focusable element', () => {
      cy.get('.skip-link').should('exist').and('have.attr', 'href', '#main-content');
    });

    it('should allow focus on interactive elements', () => {
      cy.get('a, button').first().focus();
      cy.focused().should('exist');
    });

    it('should have proper ARIA landmarks', () => {
      cy.get('[role="banner"]').should('exist');
      cy.get('main, [role="main"]').should('exist');
      cy.get('[role="contentinfo"]').should('exist');
    });

    it('should support focus on country cards', () => {
      cy.get('.country-glass-card').first().focus();
      cy.focused().should('have.class', 'country-glass-card');
    });
  });

  describe('Banks page keyboard navigation', { testIsolation: false }, () => {
    before(function () {
      cy.request({ url: '/banks', failOnStatusCode: false }).then((response) => {
        if (response.status === 429) { this.skip(); return; }
      });
      cy.visit('/banks');
      cy.waitForBlazor();
    });

    it('should allow focus on search input', () => {
      cy.get('#bank-search').focus();
      cy.focused().should('have.attr', 'id', 'bank-search');
    });

    it('should allow keyboard access to bank detail links', () => {
      cy.get('.glass-card a[aria-label^="View details for"]')
        .first()
        .focus();
      cy.focused()
        .should('have.attr', 'href')
        .and('match', /^\/[a-z]{2}(-[a-z]{2})?\/[a-z0-9\-_]+$/i);
    });
  });

  describe('Bank detail keyboard navigation', { testIsolation: false }, () => {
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
          cy.visit(href);
          cy.waitForBlazor();
        });
    });

    it('should allow keyboard focus on tabs', () => {
      cy.get('[data-testid="bank-detail-tablist"] [role="tab"]').first().focus();
      cy.focused().should('have.attr', 'role', 'tab');
    });

    it('should support tab switching via keyboard', () => {
      cy.get('[role="tab"][aria-selected="false"]').first().focus();
      cy.focused().click();
      cy.waitForBlazor();
      cy.focused().should('have.attr', 'aria-selected', 'true');
    });
  });

  describe('Form page keyboard navigation', { testIsolation: false }, () => {
    before(function () {
      cy.request({ url: '/submit-bank', failOnStatusCode: false }).then((response) => {
        if (response.status === 429) { this.skip(); return; }
      });
      cy.visit('/submit-bank');
      cy.waitForBlazor();
    });

    it('should allow keyboard access to form controls', () => {
      cy.get('input:visible, select:visible, textarea:visible').first()
        .should('not.have.attr', 'tabindex', '-1');
    });

    it('should allow keyboard access to submit button', () => {
      cy.get('button[type="submit"]').focus();
      cy.focused().should('match', 'button[type="submit"]');
    });
  });
});
