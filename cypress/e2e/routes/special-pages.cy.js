/// <reference types="cypress" />

describe('Route: Not Found (/not-found)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/not-found', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/not-found', { failOnStatusCode: false });
    cy.waitForBlazor();
  });

  it('should render a not-found page', () => {
    cy.get('main, [role="main"]').should('exist');
  });

  it('should display error/not-found messaging', () => {
    cy.get('h1, h2, h3, h4, h5').first().invoke('text').should('not.be.empty');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});

describe('Route: Rate Limit Exceeded (/rate-limit-exceeded)', { testIsolation: false }, () => {
  before(function () {
    cy.request({ url: '/rate-limit-exceeded', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) {
        this.skip();
        return;
      }
    });
    cy.visit('/rate-limit-exceeded', { failOnStatusCode: false });
    cy.waitForBlazor();
  });

  it('should render a rate-limit page', () => {
    cy.get('main, [role="main"]').should('exist');
  });

  it('should display rate-limit messaging', () => {
    cy.get('h1, h2, h3, h4, h5').first().invoke('text').should('not.be.empty');
  });

  it('should not display Blazor error UI', () => {
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});

describe('Route: Admin pages (blocked coverage)', () => {
  // Admin pages are accessible without auth in dev but we only assert safe rendering
  // SECURITY NOTE: These pages being accessible without authentication is a design finding

  it('/admin/feedback should render without crashing', function () {
    cy.request({ url: '/admin/feedback', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/admin/feedback', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('main, [role="main"]').should('exist');
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });

  it('/admin/bank-submissions should render without crashing', function () {
    cy.request({ url: '/admin/bank-submissions', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); return; }
    });
    cy.visit('/admin/bank-submissions', { failOnStatusCode: false });
    cy.waitForBlazor();
    cy.get('main, [role="main"]').should('exist');
    cy.get('body').then(($body) => {
      if ($body.find('#blazor-error-ui').length) {
        cy.get('#blazor-error-ui').should('not.be.visible');
      }
    });
  });
});
