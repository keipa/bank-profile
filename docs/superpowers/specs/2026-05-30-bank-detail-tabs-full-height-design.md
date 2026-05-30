# Bank Detail Tabs Full-Height No-Scroll Design

**Date:** 2026-05-30  
**Status:** Approved  
**Scope:** Bank Detail tab content should fill available height at desktop/tablet without vertical page scroll.

## 1. Problem Statement

The Bank Detail experience currently allows vertical overflow in tab content. The target behavior is:

1. No vertical page scroll on Bank Detail for desktop and tablet breakpoints.
2. Active tab content remains fully visible within viewport height.
3. Content should auto-fit by balanced compression, not clipping and not aggressive micro-scaling.
4. Mobile behavior should remain unchanged.

## 2. Goals and Non-Goals

### Goals

- Lock Bank Detail page to viewport height for desktop/tablet.
- Keep sidebar + tab panel inside a single viewport-constrained layout.
- Introduce a reusable fit controller that adjusts density tiers (`comfortable`, `compact`, `tight`) based on available height.
- Ensure Hero and Demo Summary tabs fit without requiring scroll.

### Non-Goals

- Redesigning information architecture or removing metrics.
- Forcing compressed fit behavior on mobile breakpoints.
- Introducing global transform-scaling for the entire panel.

## 3. Architecture and Component Boundaries

### 3.1 Page-level layout boundary

- `Components/Pages/BankDetail.razor` remains the composition root.
- Parent wrappers become explicitly height-constrained (`100dvh`/equivalent effective viewport lock) and non-scrolling for desktop/tablet.
- Every intermediate flex/grid container in the tab layout must set `min-height: 0` where needed so children can shrink correctly.

### 3.2 Tab panel fit-controller boundary

- Fit logic lives at tab panel level (not inside individual metric cards).
- Controller responsibilities:
  - Measure available panel height and rendered scene height.
  - Map measurement ratio to one of three density tiers.
  - Publish tier through CSS classes/custom properties consumed by tab scenes.

### 3.3 Scene/tab responsibilities

- Scene components (Hero, Demo Summary, others) remain declarative.
- Scenes consume density tokens only (spacing, typography size, card min-height/padding/radius), avoiding duplicated fit logic per tab.

## 4. Fit Behavior and Data Flow

### 4.1 Triggers

Recompute fit tier on:

1. Initial tab render.
2. Tab switch.
3. Viewport resize/orientation change.
4. Sidebar/layout width changes that alter panel height flow.

### 4.2 Tier mapping (balanced)

- `comfortable`: default spacing and type scale.
- `compact`: moderate reduction in gaps/padding/headings/value text.
- `tight`: bounded additional reduction to guarantee fit while preserving readability.

Compression is progressive and capped. The design intentionally avoids aggressive tiny text.

### 4.3 Breakpoint behavior

- Desktop + tablet: fit controller active; page remains viewport-locked.
- Mobile: current behavior remains unchanged; no forced fit compression.

## 5. Error Handling and Fallbacks

- If measurement is temporarily unavailable during lifecycle timing, default to `compact` tier and re-measure on next render tick/resize event.
- If a tab changes while previous measurements exist, reset tier for the new scene and re-measure after content is present.
- Do not silently clip critical metrics as a primary strategy.

## 6. Testing and Acceptance Criteria

### 6.1 Acceptance Criteria

1. No vertical page scroll on Bank Detail at desktop/tablet breakpoints.
2. Hero and Demo Summary tabs are fully visible without vertical scroll.
3. Primary metrics remain readable at all density tiers.
4. Mobile rendering and behavior are unchanged from current baseline.

### 6.2 Verification Focus

- CSS layout constraints (`height`, `min-height`, overflow boundaries).
- Tier transitions on resize and tab switch.
- Regression checks for sidebar + tab panel alignment.

## 7. Rollout Notes

- Implement incrementally: page lock + container constraints first, then fit controller, then tier token tuning per scene.
- Keep visual token changes centralized in tab CSS to simplify future tuning.
