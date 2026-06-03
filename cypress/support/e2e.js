// ***********************************************************
// Import commands.js using ES2015 syntax:
import './commands'

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Suppress Blazor circuit errors that occur during rapid page navigation.
// These are internal SignalR connection errors, not application bugs.
Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes('Circuit host not initialized') ||
      err.message.includes('circuit')) {
    return false;
  }
});
