# Navbar Simplification and Introductory Footer Links - Design Specification

**Date:** 2026-05-30  
**Status:** Approved  
**Scope:** Reduce overloaded top navigation and move secondary links into a new compact footer link row.

## Problem Statement

The current navbar contains many secondary links, which makes primary navigation noisy. The goal is to keep only essential actions in the navbar and move non-essential items to an introductory footer section that appears on all pages.

## Confirmed Decisions

- Navbar style: **Minimal**
- Footer content: **Moved links only** (no new intro text, no CTA)
- Footer visibility: **All pages**
- Footer layout: **Compact single row** (wrap on smaller screens)
- Keep existing footer legal/copyright line: **Yes**, with moved links **above** it
- Chosen approach: **A) Direct move (fastest)**

## Architecture

The layout remains split between:

- `Components/Layout/NavMenu.razor` as owner of top navigation items
- `Components/Layout/MainLayout.razor` as owner of global footer

No new architectural layer or shared navigation model is introduced in this phase. We apply a direct relocation of links from navbar to footer while preserving localization and existing layout structure.

## Component Changes

### 1) `Components/Layout/NavMenu.razor`

Keep only core navbar links:

- `nav.home` (`href=""`)
- `nav.submitBank` (`href="submit-bank"`)

Keep existing controls:

- `<LanguageSelector CompactMode="true" />`
- `<ThemeToggle />`

Keep existing dev-only admin link behavior unchanged:

- `admin/bank-submissions` remains where currently rendered

Remove these links from navbar:

- `banks`
- `ratings`
- `contacts`
- `about`
- `feedback`
- `metric-suggestions`

### 2) `Components/Layout/MainLayout.razor`

Add a compact footer link row above the existing legal line with links to:

- `banks`
- `ratings`
- `contacts`
- `about`
- `feedback`
- `metric-suggestions`

Render labels with existing localization keys:

- `nav.banks`
- `nav.ratings`
- `nav.contacts`
- `nav.about`
- `nav.feedback`
- `nav.metricSuggestions`

Keep current footer copyright/disclaimer line unchanged and below link row.

### 3) CSS updates

#### `Components/Layout/MainLayout.razor.css`

Add styles for the new footer link row:

- Compact horizontal arrangement
- Consistent spacing and hover/active states aligned to current theme tokens
- Wrapping behavior on smaller screens
- Focus-visible styling for keyboard accessibility

#### `Components/Layout/NavMenu.razor.css`

Adjust navbar spacing if needed for reduced item count; do not alter control behavior.

## Data Flow and Behavior

- No backend, persistence, projection, or domain model changes.
- No route changes.
- Navigation labels continue to come from `ILocalizationService`.
- On desktop: footer links appear in one row.
- On smaller viewports: row wraps naturally while remaining readable and tappable.
- Navbar collapse/toggler behavior remains unchanged, with fewer links inside.

## Error Handling

- No new runtime error paths are expected (static link relocation only).
- Reuse existing localization keys only; do not add new keys for this change.
- Dev-only conditional rendering for admin link remains unchanged.

## Testing Strategy

Update existing UI tests (or add focused ones in current test style) to verify:

1. Navbar shows only core links (`home`, `submit-bank`) plus controls.
2. Footer shows moved links on all pages.
3. Existing footer legal/copyright line still renders.
4. Moved footer links are navigable.
5. Mobile navbar toggle behavior remains functional.
6. Dev-only admin link behavior is unchanged.

## Out of Scope

- Introducing a shared menu configuration model
- Adding new footer intro copy or CTA
- Reworking page-level IA beyond this link relocation

## Acceptance Criteria

1. Top navbar is reduced to essential links and controls.
2. Secondary links are visible in a compact footer row across all pages.
3. Existing footer legal line remains unchanged below moved links.
4. Localization and theming continue to work without new resource keys.
5. Existing routing and dev-only admin behavior are preserved.
