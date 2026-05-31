/// <reference types="cypress" />

describe('Home Page E2E Tests', { testIsolation: false }, () => {
  const selectAlternateLanguage = () => {
    cy.get('.language-selector .language-toggle').click();
    cy.get('.language-selector .dropdown-menu .dropdown-item').should('have.length.at.least', 2);
    cy.get('.language-selector .dropdown-menu .dropdown-item').eq(1).click();
  };

  before(() => {
    cy.visit('/');
    cy.waitForBlazor();
  });

  describe('Page Load and Structure', () => {
    it('should load the home page successfully', () => {
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.get('h1').should('contain', 'Welcome to Bank Profiles');
    });

    it('should display the main navigation', () => {
      cy.get('header').should('exist');
      cy.get('.navbar-brand').should('contain', 'Bank Profiles');
    });

    it('should enforce homepage contract via shared helper', () => {
      cy.assertPageContract({
        route: '/',
        headingContains: 'Welcome to Bank Profiles',
        mainSelector: 'main, [role="main"]'
      });
      cy.assertFooterLinks(['Banks', 'Ratings', 'Contacts', 'About', 'Feedback', 'Metric Suggestions']);
    });

    it('should keep navbar minimal and expose secondary links in footer', () => {
      cy.get('header nav[aria-label="Main navigation"]').within(() => {
        cy.contains('Home').should('exist');
        cy.contains('Submit Bank').should('exist');
        cy.contains('Banks').should('not.exist');
        cy.contains('Ratings').should('not.exist');
        cy.contains('Contacts').should('not.exist');
        cy.contains('About').should('not.exist');
        cy.contains('Feedback').should('not.exist');
        cy.contains('Metric Suggestions').should('not.exist');
      });

      cy.get('footer').within(() => {
        cy.contains('a', 'Banks').should('exist');
        cy.contains('a', 'Ratings').should('exist');
        cy.contains('a', 'Contacts').should('exist');
        cy.contains('a', 'About').should('exist');
        cy.contains('a', 'Feedback').should('exist');
        cy.contains('a', 'Metric Suggestions').should('exist');
      });
    });

    it('should display the skip link for accessibility', () => {
      cy.get('.skip-link').should('exist').and('have.attr', 'href', '#main-content');
    });
  });

  describe('Country Navigation', () => {
    it('should display country cards', () => {
      cy.get('.country-glass-card').should('have.length.at.least', 5);
    });

    it('should have links to country-specific bank pages', () => {
      cy.get('.country-glass-card').first().should('have.attr', 'href').and('match', /\/banks\?country=/);
    });

    it('should display country flags and information', () => {
      cy.get('.country-glass-card').each(($card) => {
        cy.wrap($card).within(() => {
          cy.get('.country-flag').should('exist');
          cy.get('.country-name').should('exist');
          cy.get('.country-bank-count').should('exist');
        });
      });
    });
  });

  describe('Theme Toggle', () => {
    it('should have a theme toggle button', () => {
      cy.get('[aria-label*="theme" i], .theme-toggle, [data-testid="theme-toggle"]')
        .should('exist');
    });

    it('should toggle between light and dark themes', () => {
      cy.get('html').then(($html) => {
        const initialTheme = $html.attr('data-theme') || 'light';
        
        cy.get('.theme-toggle').then(($buttons) => {
          $buttons[0].click();
        });
        
        cy.wait(500);
        
        cy.get('html').should('have.attr', 'data-theme')
          .and('not.equal', initialTheme);

        cy.get('.theme-toggle').then(($buttons) => {
          $buttons[0].click();
        });
      });
    });

    it('should persist theme selection in cookies', () => {
      cy.get('.theme-toggle').then(($buttons) => {
        $buttons[0].click();
      });
      
      cy.wait(500);
      
      cy.getCookie('theme').should('exist').and('have.property', 'value')
        .and('match', /^(light|dark)$/);
    });
  });

  describe('Language Selector', () => {
    it('should have a language selector', () => {
      cy.get('[aria-label*="language" i], .language-selector, select[name*="lang" i]')
        .should('exist');
    });

    it('should display available languages', () => {
      cy.get('.language-selector .language-toggle').should('exist');
      cy.get('.language-selector .dropdown-menu .dropdown-item').should('have.length.at.least', 3);
    });

    it('should change language when selected', () => {
      selectAlternateLanguage();
      cy.getCookie('lang').should('exist');
    });

    it('should persist language across navigation', () => {
      selectAlternateLanguage();
      cy.getCookie('lang').should('exist');

      cy.visit('/banks');
      cy.waitForBlazor();
      cy.go('back');
      cy.waitForBlazor();

      cy.assertPageContract({
        route: '/',
        headingContains: 'Welcome to Bank Profiles',
        mainSelector: 'main, [role="main"]'
      });
      cy.getCookie('lang').should('exist');
    });
  });

  describe('Responsive Design', () => {
    it('should be responsive on mobile', () => {
      cy.viewport(375, 667);
      cy.get('.navbar-toggler').should('exist');
      cy.get('.country-glass-card').should('exist');
    });

    it('should be responsive on tablet', () => {
      cy.viewport(768, 1024);
      cy.get('.country-glass-card').should('be.visible');
    });

    it('should be responsive on desktop', () => {
      cy.viewport(1920, 1080);
      cy.get('.country-glass-card').should('be.visible');
      cy.get('nav a').should('be.visible');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      cy.get('[role="banner"]').should('exist');
      cy.get('[role="main"], main').should('exist');
      cy.get('[role="contentinfo"]').should('exist');
    });

    it('should have keyboard navigation', () => {
      cy.get('a, button').first().focus();
      cy.focused().should('exist');
    });

    it('should have proper heading hierarchy', () => {
      cy.get('h1').should('have.length', 1);
      cy.get('h2, h3, h4').should('exist');
    });
  });

  describe('Footer', () => {
    it('should display the footer', () => {
      cy.get('footer').should('exist').and('contain', '2026');
    });

    it('should have copyright information', () => {
      cy.get('footer').should('contain', 'Bank Profiles');
    });
  });

  describe('Performance', () => {
    it('should load within acceptable time', () => {
      cy.window().then((win) => {
        const navigation = win.performance.getEntriesByType('navigation')[0];
        expect(navigation.duration).to.be.lessThan(5000); // 5 seconds
      });
    });

    it('should not have console errors', () => {
      let consoleErrorStub;
      cy.visit('/', {
        onBeforeLoad(win) {
          consoleErrorStub = Cypress.sinon.stub(win.console, 'error');
        }
      });
      cy.waitForBlazor();
      cy.then(() => {
        expect(consoleErrorStub, 'console.error stub').to.exist;
        const criticalErrors = consoleErrorStub
          .getCalls()
          .map((call) => call.args)
          .filter((args) =>
            !JSON.stringify(args).includes('WebSocket') &&
            !JSON.stringify(args).includes('SignalR')
          );
        expect(criticalErrors, 'critical console errors').to.have.length(0);
      });
    });
  });
});
