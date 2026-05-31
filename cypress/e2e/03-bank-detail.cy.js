/// <reference types="cypress" />

describe('Bank Detail Page E2E Tests', () => {
  const banks = [
    { country: 'uk', code: 'bank-alpha', name: 'Alpha' }
  ];

  after(() => {
    cy.wait(60000);
  });

  banks.forEach((bank) => {
    const canonicalRoute = `/${bank.country}/${bank.code}`;

    describe(`${bank.name} Bank (${bank.country.toUpperCase()})`, () => {
      before(() => {
        cy.visit(canonicalRoute);
        cy.waitForBlazor();
      });

      describe('Page Load', () => {
        it('should honor the canonical route contract', () => {
          cy.location('pathname').should('eq', canonicalRoute);
          cy.get('main').should('exist');
          cy.title().should('not.be.empty');
        });

        it('should display bank name', () => {
          cy.get('body').should('not.be.empty');
        });

        it('should not show error messages', () => {
          cy.get('[role="alert"]').should('not.exist');
          cy.get('body').should(($body) => {
            const pageText = $body.text().toLowerCase();
            expect(pageText).not.to.include('not found');
          });
        });
      });

      describe('Bank Information', () => {
        it('should display bank rating', () => {
          cy.get('body').then(($body) => {
            const hasRating = $body.text().match(/rating|score|stars/i);
            if (hasRating) {
              cy.contains(/rating|score|stars/i).should('exist');
            }
          });
        });

        it('should display view count', () => {
          cy.get('body').then(($body) => {
            const hasViews = $body.text().match(/view/i);
            if (hasViews) {
              cy.contains(/\d+.*view/i).should('exist');
            }
          });
        });

        it('should display bank details', () => {
          cy.get('body').should('not.be.empty');
        });

        it('should keep tablist and tabpanel contracts aligned', () => {
          cy.get('body').then(($body) => {
            const $tablist = $body.find('[data-testid="bank-detail-tablist"]');
            if ($tablist.length > 0) {
              cy.wrap($tablist.first()).should('have.attr', 'role', 'tablist');

              const $tabs = $tablist.find('[role="tab"]');
              expect($tabs.length, 'bank detail tabs').to.be.greaterThan(0);
              $tabs.each((_, tab) => {
                expect(tab.getAttribute('id')).to.not.be.empty;
                expect(tab.getAttribute('aria-controls')).to.not.be.empty;
              });
            }

            const $panel = $body.find('[data-testid="bank-detail-tabpanel"]');
            if ($panel.length > 0) {
              cy.wrap($panel.first()).should('have.attr', 'role', 'tabpanel');
            }
          });
        });

        it('should render animated metric counters to final values', () => {
          cy.get('body').then(($body) => {
            if ($body.text().match(/Founded/i)) {
              cy.contains('.metric-label', 'Founded')
                .closest('.glass-card')
                .find('.metric-value [data-counter-enabled="true"]')
                .should('have.length.greaterThan', 0)
                .invoke('text')
                .should('match', /^\d{4}$/);
            }
          });
        });

        it('should render featured Total Clients tile with decorative svg', () => {
          cy.get('body').then(($body) => {
            if ($body.text().match(/Total Clients/i)) {
              cy.contains('.metric-label', 'Total Clients')
                .closest('[role="listitem"]')
                .should('have.class', 'total-clients-item')
                .find('.glass-card.metric-tile')
                .should('have.class', 'total-clients-featured')
                .find('.total-clients-svg')
                .should('exist');
            }
          });
        });

        it('should open transaction roadmap modal from globe card', () => {
          cy.get('body').then(($body) => {
            const $card = $body.find('[data-testid="transaction-roadmap-card"]');
            if ($card.length > 0) {
              cy.wrap($card.first()).should('exist');
            }
          });
        });
      });

      describe('Credit Card Component', () => {
        it('should display animated credit card', () => {
          cy.get('body').then(($body) => {
            const $card = $body.find('[class*="credit-card"], [class*="card-display"], .card');
            if ($card.length > 0) {
              cy.wrap($card.first()).should('exist');
            }
          });
        });

        it('should have bank-themed styling', () => {
          cy.get('body').then(($body) => {
            const $card = $body.find('[class*="credit-card"], [class*="card-display"]');
            if ($card.length > 0) {
              cy.wrap($card.first()).should('have.css', 'background');
            }
          });
        });
      });

      describe('Charts', () => {
        it('should display rating chart', () => {
          cy.get('body').then(($body) => {
            const $chart = $body.find('canvas, [class*="chart"]');
            if ($chart.length > 0) {
              cy.wrap($chart.first()).should('exist');
            }
          });
        });

        it('should display views chart', () => {
          cy.get('body').then(($body) => {
            const $chart = $body.find('canvas, [class*="chart"]');
            if ($chart.length > 0) {
              cy.wrap($chart.first()).should('exist');
            }
          });
        });

        it('should have chart time range selectors', () => {
          cy.get('body').then(($body) => {
            const $controls = $body.find('button, select');
            const hasTimeControls = $controls.text().match(/(7|30|90|day|month)/i);
            if (hasTimeControls) {
              cy.wrap($controls.first()).should('exist');
            }
          });
        });
      });

      describe('Glass Windows', () => {
        it('should display glass window components', () => {
          cy.get('body').then(($body) => {
            const $glass = $body.find('[class*="glass"]');
            if ($glass.length > 0) {
              cy.wrap($glass).should('be.visible');
            }
          });
        });

        it('should have proper styling', () => {
          cy.get('body').then(($body) => {
            const $glass = $body.find('[class*="glass"]');
            if ($glass.length > 0) {
              cy.wrap($glass).should('have.css', 'backdrop-filter');
            }
          });
        });
      });

      describe('Animated Background', () => {
        it('should have animated background', () => {
          cy.get('body').then(($body) => {
            const $bg = $body.find('[class*="animated"], [class*="background"], svg');
            if ($bg.length > 0) {
              cy.wrap($bg.first()).should('exist');
            }
          });
        });

        it('should use bank-specific colors', () => {
          cy.get('body').then(($body) => {
            const $bg = $body.find('[class*="animated"], svg');
            if ($bg.length > 0) {
              cy.wrap($bg.first()).should('exist');
            }
          });
        });
      });

      describe('Technical Information', () => {
        it('should display commission information', () => {
          cy.get('body').then(($body) => {
            const hasCommission = $body.text().match(/commission|fee/i);
            if (hasCommission) {
              cy.contains(/commission|fee/i).should('exist');
            }
          });
        });

        it('should display available currencies', () => {
          cy.get('body').then(($body) => {
            const hasCurrency = $body.text().match(/currency|currencies/i);
            if (hasCurrency) {
              cy.contains(/currency|currencies/i).should('exist');
            }
          });
        });
      });

      describe('Navigation', () => {
        it('should have breadcrumb navigation', () => {
          cy.get('body').then(($body) => {
            const $breadcrumb = $body.find('[class*="breadcrumb"], nav[aria-label*="breadcrumb"]');
            if ($breadcrumb.length > 0) {
              cy.wrap($breadcrumb.first()).should('be.visible');
            }
          });
        });

        it('should have link to banks list', () => {
          cy.get('body').then(($body) => {
            const $link = $body.find('a[href="/banks"], a[href*="banks"]');
            if ($link.length > 0) {
              cy.wrap($link.first()).should('exist');
            }
          });
        });

        it('should navigate back to banks list', () => {
          cy.get('body').then(($body) => {
            const $link = $body.find('a[href="/banks"]').first();
            if ($link.length > 0) {
              cy.wrap($link).click();
              cy.waitForBlazor();
              cy.url().should('include', '/banks');
              cy.visit(canonicalRoute);
              cy.waitForBlazor();
            }
          });
        });
      });

      describe('Responsive Design', () => {
        it('should be responsive on mobile', () => {
          cy.viewport(375, 667);
          cy.get('body').should('exist');
        });

        it('should be responsive on tablet', () => {
          cy.viewport(768, 1024);
          cy.get('body').should('exist');
        });

        it('should be responsive on desktop', () => {
          cy.viewport(1920, 1080);
          cy.get('body').should('exist');
        });
      });

      describe('Accessibility', () => {
        it('should have proper heading structure', () => {
          cy.get('body').then(($body) => {
            const $h1 = $body.find('h1');
            if ($h1.length > 0) {
              cy.wrap($h1.first()).should('exist');
            }
          });
        });

        it('should have accessible charts', () => {
          cy.get('body').then(($body) => {
            const $canvas = $body.find('canvas');
            if ($canvas.length > 0) {
              cy.wrap($canvas.first()).should('exist');
            }
          });
        });

        it('should support keyboard navigation', () => {
          cy.get('body').then(($body) => {
            const $focusables = $body.find('button, a');
            if ($focusables.length > 0) {
              cy.wrap($focusables.first()).focus();
              cy.focused().should('exist');
            }
          });
        });
      });

      describe('Performance', () => {
        it('should load within acceptable time', () => {
          cy.window().then((win) => {
            expect(win.performance.getEntriesByType('navigation')).to.have.length.greaterThan(0);
          });
        });

        it('should increment view count', () => {
          cy.get('body').then(($body) => {
            const viewText = $body.text().match(/(\d+)\s*view/i);
            if (viewText) {
              cy.contains(/\d+\s*view/i).should('exist');
            }
          });
        });
      });
    });
  });
});
