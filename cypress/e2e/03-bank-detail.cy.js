/// <reference types="cypress" />

describe('Bank Detail Tabs', () => {
  const bank = { country: 'uk', code: 'bank-alpha' };

  beforeEach(() => {
    cy.visit(`/${bank.country}/${bank.code}`, { failOnStatusCode: false });
    cy.waitForBlazor();
  });

  it('renders tablist with hero selected by default and no legacy scene HUD', () => {
    cy.get('[data-testid="bank-detail-tablist"]').should('exist');
    cy.get('[data-testid="bank-detail-tab-hero"]')
      .should('have.attr', 'aria-selected', 'true');
    cy.get('[data-testid="bank-detail-tabpanel"]').should('be.visible');
    cy.get('.scene-dots').should('not.exist');
    cy.get('.scene-hud').should('not.exist');
  });

  it('switches to fee tab and shows fee breakdown content', () => {
    cy.get('[data-testid="bank-detail-tab-fee"]').click();
    cy.get('[data-testid="bank-detail-tab-fee"]')
      .should('have.attr', 'aria-selected', 'true');
    cy.get('[data-testid="bank-detail-tabpanel"]')
      .contains(/Fee Breakdown/i)
      .should('be.visible');
  });

  it('uses horizontal tab strip behavior on mobile', () => {
    cy.viewport(375, 667);
    cy.get('[data-testid="bank-detail-tablist"]')
      .should('be.visible')
      .and('have.css', 'flex-direction', 'row');
  });

  it('keeps desktop bank detail page and active tab panel free of vertical overflow', () => {
    cy.viewport(1366, 768);

    cy.get('[data-testid="bank-detail-tab-hero"]')
      .should('have.attr', 'aria-selected', 'true');

    cy.window().then((win) => {
      const root = win.document.documentElement;
      expect(root.scrollHeight, 'page vertical overflow').to.be.lte(win.innerHeight + 1);
    });

    cy.get('[data-testid="bank-detail-tabpanel"]')
      .should('be.visible')
      .then(($panel) => {
        const panel = $panel[0];
        expect(panel.scrollHeight, 'tabpanel vertical overflow').to.be.lte(panel.clientHeight + 1);
      });
  });

  it('keeps tablet layout fitted after switching to demo tab', () => {
    cy.viewport(1024, 768);

    cy.get('[data-testid="bank-detail-tab-demo"]')
      .should('be.visible')
      .and('have.attr', 'role', 'tab')
      .click();
    cy.get('[data-testid="bank-detail-tab-demo"]')
      .should('have.attr', 'aria-selected', 'true');

    cy.window().then((win) => {
      const root = win.document.documentElement;
      expect(root.scrollHeight, 'tablet page vertical overflow').to.be.lte(win.innerHeight + 1);
    });

    cy.get('[data-testid="bank-detail-tabpanel"]')
      .should('be.visible')
      .then(($panel) => {
        const panel = $panel[0];
        expect(panel.scrollHeight, 'tablet tabpanel vertical overflow').to.be.lte(panel.clientHeight + 1);
      });
  });

  it('supports keyboard tab navigation', () => {
    cy.get('[data-testid="bank-detail-tab-hero"]').focus().type('{rightarrow}');
    cy.get('[data-testid="bank-detail-tab-demo"]')
      .should('have.attr', 'aria-selected', 'true');
  });
});
