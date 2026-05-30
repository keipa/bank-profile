# BankDetail Scene-to-Tab Redesign (No-Scroll, Left Tabs, Fade+Slide)

**Date:** 2026-05-30  
**Status:** Approved design  
**Location:** Repository root (by request)

## 1. Context

`Components\Pages\BankDetail.razor` currently implements a long, scroll-driven, multi-scene experience.  
The redesign replaces scroll scenes with page-like tab views:

1. No scene scrolling.
2. Left sidebar tab navigation on desktop.
3. Tabs switch with fade + subtle horizontal slide animation.
4. Mobile transforms tabs into a horizontal strip at the top.

## 2. Final Decisions (from brainstorming)

1. **Navigation model:** Tabs replace scroll scenes entirely.
2. **Mobile behavior:** Sidebar transforms into horizontal top tab strip.
3. **Legacy scene UI:** Remove scene dots and scene HUD completely.
4. **Transition effect:** Crossfade + slight slide.
5. **Tab visual style:** Icons only, with tooltips (desktop).
6. **Implementation approach:** Dynamic component + lazy loading (Approach B).

## 3. Goals and Non-Goals

### Goals

1. Break BankDetail into isolated tab components.
2. Keep current feature coverage while changing interaction model.
3. Improve maintainability by reducing monolithic page complexity.
4. Maintain strong UX and responsiveness on desktop and mobile.

### Non-Goals

1. No redesign of business logic or domain model.
2. No changes to backend API contracts.
3. No unrelated refactor outside BankDetail tab architecture.

## 4. Proposed Architecture

## 4.1 File Structure

```text
Components/Pages/BankDetail/
├── BankDetail.razor                  (orchestrator + tab host)
├── BankDetailBase.razor              (shared tab base behavior)
├── Models/
│   └── TabDefinition.cs              (tab metadata)
├── Shared/
│   ├── TabSidebar.razor              (desktop sidebar + mobile strip)
│   └── TabContainer.razor            (animation wrapper + transition state)
└── Tabs/
    ├── HeroTab.razor
    ├── DemoSummaryTab.razor
    ├── DetailedAnalyticsTab.razor
    ├── FeatureMatrixTab.razor
    ├── FeeBreakdownTab.razor
    └── ChartsAnalyticsTab.razor
```

## 4.2 Responsibilities

1. **BankDetail.razor**
   - Owns active tab state.
   - Loads shared page data once.
   - Supplies tab-specific parameters.
   - Hosts `DynamicComponent`.
2. **TabSidebar.razor**
   - Renders icon-only tabs with tooltips (desktop).
   - Renders horizontal top strip (mobile).
   - Emits tab change events.
3. **TabContainer.razor**
   - Coordinates fade-out/fade-in class state.
   - Guards rapid repeated tab switches.
4. **Tabs/\*.razor**
   - One focused view per scene-equivalent.
   - No scroll-scene concerns.
5. **BankDetailBase.razor**
   - Shared helper logic and common injections.

## 4.3 Tab Metadata Model

```csharp
public sealed class TabDefinition
{
    public required string Id { get; init; }
    public required string IconClass { get; init; }
    public required string Label { get; init; }
    public required Type ComponentType { get; init; }
}
```

## 5. UI and Interaction Design

## 5.1 Desktop Layout

1. Fixed left sidebar (~64px) beneath existing navbar.
2. Main content occupies remaining width and full available height.
3. Tab content behaves like page panes (single active pane, no scene scroll).

## 5.2 Mobile Layout

1. Left sidebar transforms into **top horizontal tab strip** below navbar.
2. Tab strip is horizontally scrollable with snapping.
3. Active tab stays visible; auto-scroll into view when selected programmatically.

## 5.3 Tab Style

1. Icons only in the tab control.
2. Desktop hover/focus tooltip shows full tab label.
3. Clear active state (accent indicator + contrast change).

## 6. Transition and Animation

## 6.1 Transition Contract

When changing from tab A to tab B:

1. Start A fade-out + slight left slide.
2. Swap dynamic component after fade-out completes.
3. Start B fade-in + slight right-to-center slide.

## 6.2 Motion Spec

1. Fade-out duration: ~180-220ms.
2. Fade-in duration: ~280-420ms.
3. Easing: smooth cubic-bezier (non-bouncy).
4. Slide distances:
   - Outgoing: `-16px` to `-24px`
   - Incoming: `+20px` to `+32px` -> `0`

## 6.3 Reduced Motion

Respect `prefers-reduced-motion`:

1. Disable slide.
2. Keep minimal opacity transition or immediate switch.

## 7. Data Flow and Lazy Loading

## 7.1 Parent-Owned Shared Data

`BankDetail.razor` loads core data once:

1. Bank profile data.
2. Grouped metrics and chart inputs.
3. Aggregate values (ratings/views/etc.).

## 7.2 Dynamic Component Rendering

1. Active tab maps to `ComponentType`.
2. Only active tab component is mounted.
3. Parameters are supplied via dictionary and/or cascading values.

## 7.3 Caching Strategy

1. Use parent-level cache for heavy computed tab payloads.
2. First visit computes + caches tab-specific model.
3. Subsequent visits reuse cached data to keep switching fast.

## 8. Error Handling and Resilience

1. Guard against re-entrant tab switching while transition is active.
2. Wrap dynamic tab content in `ErrorBoundary`.
3. On tab load failure:
   - Show inline recoverable error state.
   - Offer retry.
   - Keep navigation usable.
4. Never silently swallow failures; log through existing app patterns.

## 9. Accessibility

1. Use ARIA tab pattern:
   - `role="tablist"` on container.
   - `role="tab"` on controls.
   - `aria-selected`, `aria-controls`, `id` wiring.
2. Full keyboard support:
   - Arrow keys move focus among tabs.
   - Enter/Space activate focused tab.
3. Visible focus ring for keyboard users.
4. Announce tab changes through standard ARIA semantics.

## 10. Implementation Plan Shape (for next skill)

1. Extract scene sections into tab components.
2. Introduce tab metadata model and orchestrator state.
3. Implement sidebar (desktop + mobile variants).
4. Replace scroll-scene logic with tab state transitions.
5. Add fade+slide CSS animations and reduced-motion handling.
6. Remove dots/HUD and obsolete scene-scroll assets usage.
7. Wire error boundary and transition guards.
8. Add/update tests for tab behavior and responsive navigation.

## 11. Testing Strategy

1. **Component tests (xUnit/Blazor where present):**
   - Active tab rendering.
   - Guard against double-switch race.
   - Fallback UI on tab render error.
2. **E2E (Cypress):**
   - Desktop: left tab clicks switch content with expected visibility.
   - Mobile viewport: top strip appears and works.
   - Dots/HUD no longer present.
3. **Accessibility checks:**
   - Keyboard traversal across tabs.
   - ARIA roles and selected states.
4. **Regression checks:**
   - Existing bank data still appears correctly across all tabs.

## 12. Risks and Mitigations

1. **Risk:** Feature regressions while splitting large Razor file.  
   **Mitigation:** Migrate scene-by-scene with parity checks.
2. **Risk:** Animation timing causes flicker.  
   **Mitigation:** Single transition state owner + deterministic timing constants.
3. **Risk:** Mobile strip usability on narrow widths.  
   **Mitigation:** Snap scrolling + minimum touch target sizing.

## 13. Acceptance Criteria

1. BankDetail no longer depends on scene scrolling for primary navigation.
2. Desktop uses left icon-only tabs with tooltips.
3. Mobile uses horizontal tab strip at top.
4. Tab switch animation is fade + slight slide.
5. Scene dots and scene HUD are removed.
6. All previous scene content remains available via tabs.
7. Reduced-motion users receive non-sliding transitions.

## 14. Spec Self-Review Results

1. No placeholders (`TBD`/`TODO`) remain.
2. Architecture, UX, and testing sections are consistent.
3. Scope is focused on one implementation initiative.
4. Ambiguities resolved with explicit selected options.
