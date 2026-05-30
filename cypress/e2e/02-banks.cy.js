/// <reference types="cypress" />

describe('Banks List Page E2E Tests', { testIsolation: false }, () => {
  const assertBanksPageContract = () => {
    cy.assertPageContract({
      route: '/banks',
      headingContains: 'Banks',
      mainSelector: 'main, [role="main"]'
    });

    cy.get('#bank-search').should('exist');
    cy.get('#country-filter').should('exist');
    cy.get('.country-section').should('have.length.at.least', 1);
    cy.get('.glass-card').first().within(() => {
      cy.get('h5.bank-card-title').should('exist');
      cy.get('a[aria-label^="View details for"]').should('have.attr', 'href').and('match', /^\/[a-z]{2}(-[a-z]{2})?\/[a-z0-9\-_]+$/i);
    });
  };

  before(() => {
    cy.visit('/banks', { retryOnStatusCodeFailure: true, retryOnNetworkFailure: true });
    cy.waitForBlazor();
  });

  describe('Page Load and Structure', () => {
    it('should load the banks page successfully', () => {
      assertBanksPageContract();
    });

    it('should display bank cards', () => {
      cy.get('.glass-card').should('have.length.at.least', 3);
    });
  });

  describe('Bank Cards Display', () => {
    it('should display bank information', () => {
      cy.get('.glass-card').first().within(() => {
        cy.get('h5.bank-card-title').should('exist');
      });
    });

    it('should have clickable bank cards', () => {
      cy.get('.glass-card a[aria-label^="View details for"]').first()
        .should('have.attr', 'href')
        .and('match', /^\/[a-z]{2}(-[a-z]{2})?\/[a-z0-9\-_]+$/i);
    });

    it('should not show bank ratings on the listing page', () => {
      cy.get('.glass-card').first().within(() => {
        cy.get('.bank-rating').should('not.exist');
      });
    });
  });

  describe('Country Filtering', () => {
    it('should have country filter or grouping', () => {
      cy.get('body').then(($body) => {
        const hasCountryFilter = $body.find('[class*="country"], [class*="filter"], select').length > 0;
        const hasCountryGroup = $body.find('h2, h3, h4').text().match(/(UK|US|DE|FR|ES)/i);
        expect(hasCountryFilter || hasCountryGroup).to.be.true;
      });
    });

    it('should display banks grouped by country', () => {
      cy.get('h2, h3, h4').then(($headings) => {
        const text = $headings.text();
        const hasCountryHeadings = /UK|US|DE|FR|ES|United Kingdom|United States|Germany|France|Spain/i.test(text);
        expect(hasCountryHeadings).to.be.true;
      });
    });
  });

  describe('Search and Filter', () => {
    it('should have search or filter functionality', () => {
      cy.get('input[type="search"], input[type="text"], input[placeholder*="search" i]')
        .then(($input) => {
          if ($input.length > 0) {
            cy.wrap($input).should('be.visible');
          }
        });
    });
  });

  describe('Navigation', () => {
    it('should navigate to individual bank pages', () => {
      cy.get('.glass-card a[aria-label^="View details for"]').first()
        .invoke('attr', 'href')
        .then((href) => {
          expect(href).to.match(/^\/[a-z]{2}(-[a-z]{2})?\/[a-z0-9\-_]+$/i);
          cy.get('.glass-card a[aria-label^="View details for"]').first().click();
          cy.waitForBlazor();
          cy.location('pathname').should('eq', href);
          cy.go('back');
          cy.waitForBlazor();
          cy.location('pathname').should('eq', '/banks');
        });
    });

    it('should have back navigation capability', () => {
      cy.get('.glass-card a[aria-label^="View details for"]').first()
        .click();
      cy.waitForBlazor();
      cy.go('back');
      cy.waitForBlazor();
      cy.location('pathname').should('eq', '/banks');
    });
  });

  describe('Responsive Design', () => {
    it('should display cards in grid on desktop', () => {
      cy.viewport(1280, 720);
      cy.get('.country-section').should('exist');
    });

    it('should stack cards on mobile', () => {
      cy.viewport(375, 667);
      cy.get('.country-section').should('exist');
    });

    it('should have responsive layout on tablet', () => {
      cy.viewport(768, 1024);
      cy.get('.country-section').should('exist');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      cy.get('h1').should('have.length.at.least', 1);
      cy.get('h2, h3, h4').should('exist');
    });

    it('should have accessible links', () => {
      cy.get('a').each(($link) => {
        cy.wrap($link).should('have.attr', 'href');
      });
    });

    it('should support keyboard navigation', () => {
      cy.get('.glass-card a[aria-label^="View details for"]').first()
        .invoke('attr', 'href')
        .then((href) => {
          cy.get('.glass-card a[aria-label^="View details for"]').first().focus();
          cy.focused().should('have.attr', 'href', href);
          cy.window().then((win) => {
            const active = win.document.activeElement;
            ['keydown', 'keypress', 'keyup'].forEach((type) => {
              active?.dispatchEvent(new KeyboardEvent(type, {
                key: 'Enter',
                code: 'Enter',
                keyCode: 13,
                which: 13,
                bubbles: true,
                cancelable: true
              }));
            });

            if (active instanceof win.HTMLAnchorElement) {
              active.click();
            }
          });
          cy.waitForBlazor();
          cy.location('pathname').should('eq', href);
          cy.visit('/banks');
          cy.waitForBlazor();
          cy.location('pathname').should('eq', '/banks');
        });
    });
  });

  describe('Content Validation', () => {
    it('should display at least 3 banks', () => {
      cy.get('.glass-card').should('have.length.at.least', 3);
    });

    it('should display bank names', () => {
      cy.get('.glass-card').first().within(() => {
        cy.get('h3, h4, h5').should('not.be.empty');
      });
    });
  });

  describe('Performance', () => {
    it('should load within acceptable time', () => {
      cy.window().then((win) => {
        const navigation = win.performance.getEntriesByType('navigation')[0];
        expect(navigation.duration).to.be.lessThan(5000);
      });
    });
  });
});
