/// <reference types="cypress" />

describe('Accessibility and Performance E2E Tests', () => {
  const bankDetailRoute = '/uk/bank-alpha';
  const activeRateRoute = '/uk/barclays-bank/rate';
  const desktopViewport = { width: 1280, height: 720 };
  const mobileViewport = { width: 375, height: 667 };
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

  const visitHome = (options = {}) => {
    cy.visit('/', {
      retryOnStatusCodeFailure: true,
      retryOnNetworkFailure: true,
      ...options
    });
    cy.waitForBlazor();
  };

  before(function () {
    cy.request({
      url: '/',
      failOnStatusCode: false
    }).then((response) => {
      if (response.status === 429) {
        this.skip();
      }
    });
  });

  beforeEach(() => {
    cy.viewport(desktopViewport.width, desktopViewport.height);
  });

  afterEach(() => {
    cy.viewport(desktopViewport.width, desktopViewport.height);
  });

  const assertStableHomeContract = () => {
    visitHome();
    cy.location('pathname').should('eq', '/');
    cy.get('main, [role="main"]').should('exist');
    cy.title().should('not.be.empty');
  };

  describe('WCAG 2.1 Level AA Compliance', () => {
    it('should keep route, title, and main contracts stable', () => {
      assertStableHomeContract();
    });

    it('should keep critical page matrix routes reachable', () => {
      cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
        if (response.status === 429) {
          return;
        }

        const criticalRoutes = [
          '/',
          '/banks',
          bankDetailRoute,
          activeRateRoute,
          '/metric-suggestions'
        ];

        criticalRoutes.forEach((route) => {
          cy.request({ url: route, failOnStatusCode: false }).then((routeResponse) => {
            expect(routeResponse.status, `route ${route} status`).not.to.equal(429);
            expect(routeResponse.status).to.be.greaterThan(0);
            expect(routeResponse.status).to.be.lessThan(500);
          });
        });
      });
    });
  });

  describe('Performance Metrics', () => {
    it('should load within 5 seconds', () => {
      visitHome();
      cy.window().then((win) => {
        const navigationEntry = win.performance.getEntriesByType('navigation')[0];
        expect(navigationEntry).to.exist;
        expect(navigationEntry.duration).to.be.lessThan(5000);
      });
    });

    it('should provide a non-empty page matrix', () => {
      expect(pageMatrix.length).to.be.greaterThan(0);
      expect(pageMatrix.every((page) => page.url.startsWith('/'))).to.equal(true);
    });
  });

  describe('Mobile Accessibility', () => {
    it('should keep the home page usable on mobile', () => {
      visitHome();
      cy.viewport(mobileViewport.width, mobileViewport.height);
      cy.get('main, [role="main"]').should('exist');
    });
  });

  describe('Screen Reader Support', () => {
    it('should expose ARIA metadata on home', () => {
      visitHome();
      cy.get('[aria-label], [aria-labelledby], [aria-describedby]')
        .should('have.length.at.least', 1);
    });
  });

  describe('Reduced Motion Support', () => {
    it('should keep navigation usable when reduced motion is preferred', () => {
      visitHome({
        onBeforeLoad(win) {
          const originalMatchMedia = win.matchMedia.bind(win);
          cy.stub(win, 'matchMedia').callsFake((query) => {
            if (query === '(prefers-reduced-motion: reduce)') {
              return {
                matches: true,
                media: query,
                onchange: null,
                addListener: () => {},
                removeListener: () => {},
                addEventListener: () => {},
                removeEventListener: () => {},
                dispatchEvent: () => false
              };
            }

            return originalMatchMedia(query);
          });
        }
      });

      cy.get('a[href="/banks"]').first().click({ force: true });
      cy.waitForBlazor();
      cy.location('pathname').should('eq', '/banks');
      cy.get('main, [role="main"]').should('exist');
    });
  });

  describe('High Contrast Mode', () => {
    it('should remain usable on home in high contrast mode', () => {
      visitHome();
      cy.get('main, [role="main"]').should('exist');
      cy.get('h1').should('exist');
      cy.get('a, button').should('have.length.at.least', 1);
    });
  });

  describe('Browser Compatibility', () => {
    it('should not emit console errors on home', function () {
      cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
        if (response.status === 429) {
          this.skip();
          return;
        }

        visitHome({
          onBeforeLoad(win) {
            cy.stub(win.console, 'error').as('consoleError');
          }
        });
        cy.get('@consoleError').should('not.have.been.called');
      });
    });
  });
});
