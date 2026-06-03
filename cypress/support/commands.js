// ***********************************************
// Cypress custom commands and global configuration
// ***********************************************

// Wait for Blazor to initialize
Cypress.Commands.add('waitForBlazor', () => {
  cy.window().then((win) => {
    return new Cypress.Promise((resolve) => {
      if (win.Blazor) {
        resolve();
      } else {
        const checkBlazor = setInterval(() => {
          if (win.Blazor) {
            clearInterval(checkBlazor);
            clearTimeout(timeout);
            resolve();
          }
        }, 100);
        const timeout = setTimeout(() => {
          clearInterval(checkBlazor);
          resolve();
        }, 5000);
      }
    });
  });
  cy.wait(500); // Additional wait for SignalR connection
});

// Check accessibility
Cypress.Commands.add('checkA11y', (context = null, options = {}) => {
  const defaultOptions = {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
    },
    ...options
  };
  
  // Basic accessibility checks without axe-core
  cy.get('h1, h2, h3, h4, h5, h6').should('exist');
  cy.get('[role="main"], main').should('exist');
  cy.get('img').each(($img) => {
    cy.wrap($img).should('have.attr', 'alt');
  });
});

// Test responsive design
Cypress.Commands.add('testResponsive', (callback) => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 720 }
  ];

  viewports.forEach((viewport) => {
    cy.viewport(viewport.width, viewport.height);
    cy.log(`Testing on ${viewport.name} (${viewport.width}x${viewport.height})`);
    callback(viewport);
  });
});

// Check for console errors
Cypress.Commands.add('checkConsoleErrors', () => {
  cy.window().then((win) => {
    const logs = win.console.error.args || [];
    expect(logs.length, 'Console errors').to.equal(0);
  });
});

// Intercept Blazor SignalR
Cypress.Commands.add('interceptBlazorHub', () => {
  cy.intercept('/_blazor*').as('blazorHub');
});

// Custom assertions
Cypress.Commands.add('shouldBeVisible', { prevSubject: true }, (subject) => {
  cy.wrap(subject).should('be.visible').and('not.be.disabled');
});

Cypress.Commands.add('assertPageContract', ({ route, headingContains, mainSelector = 'main, [role="main"]' }) => {
  cy.location('pathname').should('eq', route);
  cy.get(mainSelector).should('exist');
  cy.get('h1, h2').first().should('contain.text', headingContains);
});

Cypress.Commands.add('assertFooterLinks', (labels) => {
  cy.get('footer').within(() => {
    labels.forEach((label) => cy.contains('a', label).should('exist'));
  });
});

// --- Route smoke helper ---
// Validates a route is reachable and renders expected page contract
Cypress.Commands.add('assertRouteSmoke', ({ route, statusRange = [200, 399], headingPattern, mainSelector = 'main, [role="main"]' }) => {
  cy.request({ url: route, failOnStatusCode: false }).then((response) => {
    expect(response.status, `${route} status in range`).to.be.within(statusRange[0], statusRange[1]);
  });
  cy.visit(route, { failOnStatusCode: false });
  cy.waitForBlazor();
  cy.get(mainSelector).should('exist');
  if (headingPattern) {
    cy.get('h1, h2').first().invoke('text').should('match', headingPattern);
  }
});

// --- Runtime bank discovery helper ---
// Discovers a valid bank from the /banks listing page and returns { href, country, code }
Cypress.Commands.add('discoverBank', () => {
  cy.visit('/banks', { retryOnStatusCodeFailure: true });
  cy.waitForBlazor();
  cy.get('.glass-card a[aria-label^="View details for"]')
    .first()
    .invoke('attr', 'href')
    .then((href) => {
      const match = href.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\/([a-z0-9\-_]+)$/i);
      expect(match, `bank href ${href} matches /{country}/{code}`).to.not.be.null;
      return cy.wrap({ href, country: match[1], code: match[2] });
    });
});

// --- Keyboard traversal helper ---
// Asserts that interactive elements in a container are focusable
Cypress.Commands.add('assertKeyboardTraversal', (containerSelector, minFocusableCount = 2) => {
  cy.get(containerSelector).within(() => {
    cy.get('a, button, input, select, textarea, [tabindex="0"]')
      .should('have.length.at.least', minFocusableCount)
      .first()
      .focus();
    cy.focused().should('exist');
  });
});

// --- Viewport assertion helper ---
// Runs assertions at all three standard viewport presets
Cypress.Commands.add('assertAtViewports', (assertionFn) => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1920, height: 1080 }
  ];

  viewports.forEach((vp) => {
    cy.viewport(vp.width, vp.height);
    cy.log(`Viewport: ${vp.name} (${vp.width}x${vp.height})`);
    assertionFn(vp);
  });
});

// --- Failure diagnostics helper ---
// Captures debugging context on failure (URL, container snapshot, console errors)
Cypress.Commands.add('captureFailureDiagnostics', (contextSelector = 'main') => {
  cy.url().then((url) => cy.log(`Current URL: ${url}`));
  cy.get(contextSelector).then(($el) => {
    cy.log(`Container text (first 500 chars): ${$el.text().substring(0, 500)}`);
  });
});

// --- Precondition failure helper ---
// Explicit failure with diagnostics when a test precondition is not met
Cypress.Commands.add('failPrecondition', (message) => {
  cy.captureFailureDiagnostics();
  throw new Error(`PRECONDITION FAILURE: ${message}`);
});

// Global before hook
beforeEach(() => {
  // Suppress uncaught exceptions from Blazor
  cy.on('uncaught:exception', (err, runnable) => {
    // Don't fail tests on Blazor reconnection errors
    if (err.message.includes('WebSocket') || err.message.includes('SignalR')) {
      return false;
    }
    return true;
  });
});
