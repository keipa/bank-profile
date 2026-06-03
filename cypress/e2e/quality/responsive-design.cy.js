/// <reference types="cypress" />

describe('Quality: Responsive Design', () => {
  // Tests responsive rendering at mobile (375x667), tablet (768x1024), desktop (1920x1080)
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1920, height: 1080 }
  ];

  beforeEach(function () {
    cy.request({ url: '/', failOnStatusCode: false }).then((response) => {
      if (response.status === 429) { this.skip(); }
    });
  });

  describe('Home page responsiveness', () => {
    viewports.forEach((vp) => {
      it(`should render correctly on ${vp.name} (${vp.width}x${vp.height})`, () => {
        cy.viewport(vp.width, vp.height);
        cy.visit('/');
        cy.waitForBlazor();
        cy.get('main, [role="main"]').should('exist');
        cy.get('.country-glass-card').should('have.length.at.least', 1);
        if (vp.name === 'mobile') {
          cy.get('.navbar-toggler').should('exist');
        }
      });
    });
  });

  describe('Banks page responsiveness', () => {
    viewports.forEach((vp) => {
      it(`should render correctly on ${vp.name} (${vp.width}x${vp.height})`, () => {
        cy.viewport(vp.width, vp.height);
        cy.visit('/banks');
        cy.waitForBlazor();
        cy.get('main, [role="main"]').should('exist');
        cy.get('.country-section').should('have.length.at.least', 1);
        cy.get('.glass-card').should('have.length.at.least', 1);
      });
    });
  });

  describe('Bank detail responsiveness', { testIsolation: false }, () => {
    let bankHref;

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
          bankHref = href;
        });
    });

    viewports.forEach((vp) => {
      it(`should render correctly on ${vp.name} (${vp.width}x${vp.height})`, () => {
        cy.viewport(vp.width, vp.height);
        cy.visit(bankHref);
        cy.waitForBlazor();
        cy.get('main, [role="main"]').should('exist');
        cy.get('[data-testid="bank-detail-tablist"]').should('exist');
        cy.get('[data-testid="bank-detail-tabpanel"]').should('exist');
      });
    });
  });

  describe('Ratings page responsiveness', () => {
    viewports.forEach((vp) => {
      it(`should render correctly on ${vp.name} (${vp.width}x${vp.height})`, () => {
        cy.viewport(vp.width, vp.height);
        cy.visit('/ratings');
        cy.waitForBlazor();
        cy.get('main, [role="main"]').should('exist');
        cy.get('table[aria-label="Bank ratings comparison table"]').should('exist');
      });
    });
  });

  describe('Form page responsiveness (Submit Bank)', () => {
    viewports.forEach((vp) => {
      it(`should render correctly on ${vp.name} (${vp.width}x${vp.height})`, () => {
        cy.viewport(vp.width, vp.height);
        cy.visit('/submit-bank');
        cy.waitForBlazor();
        cy.get('main, [role="main"]').should('exist');
        cy.get('form, [data-testid="submit-bank-form"]').should('exist');
        cy.get('button[type="submit"]').should('exist');
      });
    });
  });
});
