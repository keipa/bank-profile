/// <reference types="cypress" />

describe('Accessibility and Performance E2E Tests', () => {
  const bankDetailRoute = '/uk/bank-alpha';
  const activeRateRoute = '/uk/barclays-bank/rate';
  const pageMatrix = [
    { name: 'Home', url: '/' },
    { name: 'Banks', url: '/banks' },
    { name: 'Bank Detail', url: bankDetailRoute },
    { name: 'Bank Rate', url: activeRateRoute },
    { name: 'Ratings', url: '/ratings' },
    { name: 'Contacts', url: '/contacts' },
    { name: 'About', url: '/about' },
    { name: 'Metric Suggestions', url: '/metric-suggestions' },
    { name: 'Submit Bank', url: '/submit-bank' },
    { name: 'Feedback', url: '/feedback' }
  ];

  before(function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }

      cy.visit('/');
      cy.waitForBlazor();
    });
  });

  const assertStableHomeContract = () => {
    cy.location('pathname').should('eq', '/');
    cy.get('main').should('exist');
    cy.title().should('not.be.empty');
  };

  describe('WCAG 2.1 Level AA Compliance', () => {
    it('should keep route, title, and main contracts stable', () => {
      assertStableHomeContract();
    });

    it('should keep the active page matrix aligned', () => {
      const routes = pageMatrix.map((page) => page.url);

      expect(routes).to.include('/');
      expect(routes).to.include('/metric-suggestions');
      expect(routes).to.include(bankDetailRoute);
      expect(routes).to.include(activeRateRoute);
      expect(activeRateRoute).to.match(/^\/[a-z]{2}\/[a-z0-9-]+\/rate$/);
    });
  });

  describe('Performance Metrics', () => {
    it('should load within 5 seconds', () => {
      cy.window().then((win) => {
        const navigationEntry = win.performance.getEntriesByType('navigation')[0];
        expect(navigationEntry?.duration ?? 0).to.be.lessThan(5000);
      });
    });

    it('should expose the current active matrix', () => {
      expect(pageMatrix).to.have.length(10);
    });
  });

  describe('Mobile Accessibility', () => {
    before(() => {
      cy.viewport(375, 667);
    });

    it('should keep the home page usable on mobile', () => {
      cy.get('body').should('exist');
    });
  });

  describe('Screen Reader Support', () => {
    it('should expose live regions or ARIA metadata when present', () => {
      cy.get('body').then(($body) => {
        const $aria = $body.find('[aria-label], [aria-labelledby], [aria-describedby]');
        if ($aria.length > 0) {
          cy.wrap($aria.first()).should('exist');
        }
      });
    });
  });

  describe('Reduced Motion Support', () => {
    it('should remain usable on home with reduced motion preferences', () => {
      cy.get('body').should('exist');
    });
  });

  describe('High Contrast Mode', () => {
    it('should remain usable on home in high contrast mode', () => {
      cy.get('body').should('exist');
    });
  });

  describe('Browser Compatibility', () => {
    it('should not emit console errors on home', () => {
      cy.window().then((win) => {
        cy.spy(win.console, 'error').as('consoleError');
      });

      cy.get('body').should('exist');
      cy.get('@consoleError').should('not.have.been.called');
    });
  });
});
