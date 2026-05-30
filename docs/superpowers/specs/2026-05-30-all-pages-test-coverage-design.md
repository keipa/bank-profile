# All Existing Pages Test Coverage Expansion (Cypress + xUnit) - Design Specification

**Date:** 2026-05-30  
**Status:** Approved  
**Scope:** Heavily expand automated test coverage across all existing pages, with Cypress-first weighting and targeted xUnit additions.

## Problem Statement

Current tests cover major paths, but coverage depth is uneven across pages and service edge behavior. The goal is to significantly increase confidence for all existing pages with deterministic Cypress checks, while reinforcing critical backend logic through xUnit in routing/localization/ratings/bank-data areas.

## Confirmed Decisions

- Coverage target: **All existing pages**
- Coverage depth: **Heavy**
- Split: **Cypress-heavy** (~70/30)
- Cypress strategy: **Extend existing numbered specs (01-09)**, no replacement structure
- Chosen approach: **Page-by-page hardening in each existing spec**
- xUnit focus areas:
  - navigation-routing
  - localization
  - ratings
  - bank-data

## Architecture

The test architecture is a two-layer model:

1. **UI/flow contracts (Cypress, primary):** verify end-to-end page contracts and navigation continuity.
2. **Service/domain guarantees (xUnit, secondary):** verify deterministic business behavior behind UI flows.

No new test frameworks or broad structural rewrites are introduced. Existing repo conventions and folder organization remain the source of truth.

## Component and File Changes

### 1) Cypress (`cypress/e2e/*.cy.js`)

Extend existing numbered specs in place:

- `01-home.cy.js`
- `02-banks.cy.js`
- `03-bank-detail.cy.js`
- `04-ratings.cy.js`
- `05-contacts.cy.js`
- `06-about.cy.js`
- `07-navigation.cy.js`
- `08-language-selector.cy.js`
- `09-metric-suggestions.cy.js`

Add assertions for:

- page headings/titles and primary landmarks
- navbar/footer link behavior and route transitions
- key page-level controls and visible core content
- canonical bank detail route behavior and stable rendering expectations
- localized label persistence on language switch flows
- metric suggestion form validation and submission state handling

Small helper additions are allowed in `cypress/support/commands.js` only where repeated checks appear across multiple specs.

### 2) xUnit (`Tests/`)

Add or extend test suites aligned to selected areas:

- **Navigation/routing + localization**
  - `CountryServiceTests` (new)
  - `LocalizationServiceTests` (new)
- **Ratings**
  - extend existing `RatingServiceTests`
- **Bank data**
  - extend `Tests/Features/BankProfiles/BankDataServiceMergeTests.cs`

New tests follow existing project test patterns (xUnit + current mocking/stub style).

## Data Flow and Behavior Under Test

### Cypress flow

1. Visit page
2. Wait for Blazor initialization (`cy.waitForBlazor()`)
3. Assert page contract (identity + core UI + key links/actions)
4. Assert navigation continuity (enter/exit page through nav/footer/internal links)
5. Assert state continuity where applicable (language/theme/navigation visibility)

### xUnit flow

1. Arrange deterministic service dependencies
2. Execute one service behavior per test
3. Assert explicit output contracts:
   - expected mappings/fallbacks
   - valid vs invalid input handling
   - summary/merge behavior stability

## Error Handling and Reliability Rules

- Prefer stable selectors/ids/semantic roles over brittle structure selectors.
- Keep assertions scoped to one observable contract to simplify failure diagnosis.
- Avoid broad mocking in Cypress; prefer real app behavior under current setup.
- For xUnit, avoid hidden pass paths and ambiguous assertions; each test documents a concrete rule.
- Invalid inputs (e.g., bank code validation paths) must assert explicit expected fallback outputs.

## Testing Strategy

### Cypress-heavy strategy

- Prioritize breadth + depth on all existing pages by expanding current specs.
- Validate both page-local behavior and cross-page navigation contracts.
- Include representative success/failure states where the UI supports them.

### xUnit support strategy

- Add high-signal tests for:
  - country/language mapping and fallback
  - rating summary and invalid-bank paths
  - bank-data merge/cache/validation stability
- Keep tests deterministic and fast.

## Out of Scope

- Replacing Cypress numbering strategy with a new spec architecture
- Introducing new test frameworks or runners
- Refactoring production features unrelated to testability needs of this scope

## Acceptance Criteria

1. All existing pages have significantly expanded Cypress coverage in existing numbered spec files.
2. Added Cypress checks cover page contract + navigation continuity for each page.
3. New/extended xUnit suites exist for navigation-routing, localization, ratings, and bank-data.
4. Added xUnit tests verify explicit edge behavior (fallbacks, invalid input handling, merge stability).
5. Test additions remain readable and diagnosable without introducing brittle abstractions.
