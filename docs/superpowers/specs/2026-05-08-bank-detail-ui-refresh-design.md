# Bank Profile Detail Page UI Refresh - Design Specification

**Date:** 2026-05-08  
**Status:** Approved  
**Scope:** Update BankDetail.razor page with 4 new scene designs from mockups

## Problem Statement

The current bank profile details page uses a scene-based scrolling system with glass-morphism tiles. We need to refresh the UI to match 4 design mockups that show a more polished, data-rich presentation style while maintaining the existing scene navigation infrastructure (dots, HUD, arrows, aurora background).

## Design Overview

Refresh the BankDetail page with an inline scene architecture. All new scene markup will be added directly to BankDetail.razor with helper methods in the code-behind for data transformation. Scene-specific CSS will be isolated to bank-detail-scenes.css to avoid affecting other pages.

**Final Scene Structure (6 scenes total):**
1. Hero Scene (updated) - Bank name, hero numbers, card designs
2. Demo Summary Scene (new) - 2x3 metric grid
3. Detailed Analytics Scene (new) - Charts and detailed metrics
4. Standardized Attributes Scene (updated) - Feature badge grid
5. Fee Breakdown Scene (new) - Grouped fee cards
6. Charts & Analytics Scene (existing) - Keep as-is

## User Requirements

### Confirmed Decisions
- **Data handling:** Graceful degradation with placeholders for missing data (don't extend domain model)
- **Scene flow:** Update hero to match mockup, keep existing Feature Matrix, add new scenes for missing mockup content
- **Feature badges:** Fixed set of ~40-50 standard features shown for all banks
- **Charts:** Generate mock historical data via backward interpolation from current values
- **Architecture:** Scene-inline approach (all markup in BankDetail.razor)
- **CSS scope:** Scene-specific styles that won't affect other pages

## Architecture

### File Structure

```
Components/Pages/
  BankDetail.razor          # All scene markup inline (~1000-1200 lines after changes)
  BankDetail.razor.cs       # Code-behind with data transformation helpers

wwwroot/css/
  bank-detail-scenes.css    # All new scene-specific styles

Resources/Strings.*.json    # Localization keys for new content (5 language files)
```

### Data Flow

```
OnInitializedAsync
  ↓
Load BankProfile from IBankDataService
  ↓
Helper methods transform domain data → view models
  ├─ GetDemoSummaryMetrics() → 6 metric cards
  ├─ GetDetailedAnalyticsData() → chart datasets
  ├─ GetStandardFeatureStatuses() → 40-50 feature badges
  ├─ GetGroupedFees() → fee sections
  └─ GenerateMockHistoricalData() → chart time series
  ↓
Inline scene markup renders using view models
  ↓
CSS applies all styling
```

### Key Helper Methods

All methods defined in BankDetail.razor.cs:

**`GetDemoSummaryMetrics()`**
- Returns view model with 6 cards for Demo Summary grid
- Card systems: Join `_bank.Systems.CardNetworks` (e.g., "Visa, Mastercard")
- Currencies: Join `_bank.Currencies.Supported` (e.g., "USD, EUR, GBP")
- Branches: `_bank.Branches.TotalCount` or "N/A"
- Commissions: `_bank.Fees.Commissions.IncomingDomesticPercent` / `OutgoingDomesticPercent`
- SWIFT: `_bank.Compliance.InternationalStandards.Swift` status → "Available" or "Not Available"
- Online banking: Join `_bank.DigitalChannels.OnlineBanking` platforms

**`GenerateMockHistoricalData(int currentValue, int dataPoints)`**
- Takes current value (e.g., 185,000 clients) and number of historical points to generate
- Creates backward interpolation with realistic growth pattern
- Uses random variation (±5-15%) per period with upward trend bias
- Returns `List<(string period, int value)>` for chart rendering
- Example: Current 185,000 → [2022: 132,480, 2023: 149,920, 2024: 168,340, 2025: 185,210, Q1 2026: 191,845]

**`GetStandardFeatureStatuses()`**
- Returns fixed list of 40-50 standard features all banks should display
- Maps domain model fields to feature badges
- Checks: `_bank.Compliance`, `.Systems`, `.Products`, `.DigitalChannels`
- Returns `List<(string label, string icon, FeatureStatus status)>`
- Status values: Available (green ✓), Unavailable (red ✗), Partial (yellow −), Supported (green ✓)
- Features include: KYC, AML, SWIFT, SEPA, IBAN, Visa, Mastercard, Apple Pay, Google Pay, Mortgage, Savings, Investment tools, Escrow, Joint accounts, Cross-border payments, etc.

**`GetGroupedFees()`**
- Categorizes all fees from `_bank.Fees` into display sections
- Returns `Dictionary<string, List<(string label, string value, bool highlighted)>>`
- Categories:
  - Accounts & Maintenance: Opening, monthly maintenance, closure
  - Transfers: Incoming/outgoing domestic/international percentages
  - Specialized Payments: SWIFT processing, urgent surcharge, FX markup
  - Card Services: Issuance fee, premium card annual fee
  - ATM & Cash: Local withdrawal %, international ATM %
  - Punitive & Admin: Chargeback handling, dormancy fee
- Highlighted fees (FX markup, key percentages) for visual emphasis

**`CalculateFeeComparisonData()`**
- Averages fees in each category and buckets into LOW/MEDIUM/HIGH
- Returns `List<(string category, string level, string color)>` for bar chart
- Example: Transfer costs (avg 0.65%) → LOW (green), Special Surcharges (avg 1.95%) → HIGH (red)

### Null/Missing Data Handling

All helper methods must handle null/missing data gracefully:
- Return "N/A" string for display when values are null
- Hide sections/cards when entire data object is missing
- Charts render with single current data point if historical generation fails
- Feature badges default to "Unavailable" status if corresponding domain field is null
- No exceptions thrown for missing data

## Scene Specifications

### Scene 1: Hero Scene (Updated)

**Changes to existing hero scene:**
- Add hero numbers section below bank name: Large display of total clients (e.g., "185,000") with owner residence country label (e.g., "Hungary")
- Keep existing card designs widget below hero numbers
- Remove current overview/ratings tiles (moved to Demo Summary scene)

**Markup structure:**
```html
<section class="scene scene-hero">
  <div class="scene-inner">
    <!-- Existing bank header -->
    <header class="bank-header-apple">...</header>
    
    <!-- NEW: Hero numbers display -->
    <div class="hero-numbers-section">
      <div class="hero-number-primary">
        <span class="hero-number-value">@(_bank.Clients?.Total?.ToString("N0") ?? "N/A")</span>
        <span class="hero-number-label">Total Clients</span>
      </div>
      <div class="hero-residence">
        <span class="hero-residence-label">Owner Residence</span>
        <span class="hero-residence-value">@_bank.CountryOfOwnerResidence</span>
      </div>
    </div>
    
    <!-- Existing card designs widget -->
    <CardDesignWidget ... />
  </div>
</section>
```

### Scene 2: Demo Summary Scene (New)

**Layout:** 2x3 grid of metric cards on desktop, stacked vertically on mobile

**Content:** 6 metric cards from `GetDemoSummaryMetrics()`:
1. Card systems (icon: credit-card)
2. Currencies (icon: dollar-sign)
3. Branches (icon: map-marker-alt)
4. Commission rates (icon: percent)
5. SWIFT availability (icon: globe)
6. Online banking platforms (icon: mobile-alt)

**Markup structure:**
```html
<section class="scene scene-demo-summary">
  <div class="scene-inner">
    <h2 class="scene-section-title">Summary Overview</h2>
    <div class="demo-summary-grid">
      @foreach (var card in GetDemoSummaryMetrics())
      {
        <div class="metric-card-inline">
          <div class="metric-card-header">
            <span class="metric-card-label">@card.Label</span>
            <i class="fas fa-@card.Icon metric-card-icon"></i>
          </div>
          <div class="metric-card-value">@card.Value</div>
          @if (!string.IsNullOrEmpty(card.Unit))
          {
            <div class="metric-card-unit">@card.Unit</div>
          }
        </div>
      }
    </div>
  </div>
</section>
```

### Scene 3: Detailed Analytics Scene (New)

**Layout:** Charts section + detailed metrics grid + key strengths pills

**Content:**
- Rating Trend Chart: SVG line chart with 5 data points showing rating progression
- Client Growth Chart: SVG vertical bar chart showing client count over time
- Branches History Chart: SVG line chart showing branch expansion
- Detailed metrics grid: Additional metric cards (client types, satisfaction, support time, uptime, ATM network)
- Key Strengths pills: Icon-based badges for bank highlights (Fast onboarding, Multi-currency, etc.)

**Charts:** Inline SVG rendered in markup, data from `GenerateMockHistoricalData()`

**Markup structure:**
```html
<section class="scene scene-detailed-analytics">
  <div class="scene-inner">
    <h2 class="scene-section-title">Detailed Analytics</h2>
    
    <!-- Charts section -->
    <div class="analytics-charts-grid">
      <div class="chart-container">
        <h3>Rating Trend</h3>
        <svg viewBox="0 0 400 200">
          <!-- SVG line chart path, data points, axis labels -->
        </svg>
      </div>
      <div class="chart-container">
        <h3>Client Growth</h3>
        <svg viewBox="0 0 400 200">
          <!-- SVG vertical bars -->
        </svg>
      </div>
      <div class="chart-container">
        <h3>Branches History</h3>
        <svg viewBox="0 0 400 200">
          <!-- SVG line chart -->
        </svg>
      </div>
    </div>
    
    <!-- Detailed metrics grid -->
    <div class="detailed-metrics-grid">
      <!-- Metric cards similar to Demo Summary -->
    </div>
    
    <!-- Key strengths pills -->
    <div class="key-strengths-section">
      <h3>Key Strengths</h3>
      <div class="strengths-pills">
        <div class="strength-pill">
          <i class="fas fa-bolt"></i>
          <span>Fast onboarding</span>
        </div>
        <!-- More pills... -->
      </div>
    </div>
  </div>
</section>
```

### Scene 4: Standardized Attributes Scene (Updated Feature Matrix)

**Layout:** Dense grid of feature status badges (~40-50 badges)

**Content:** Fixed set of standard features from `GetStandardFeatureStatuses()`

**Categories covered:**
- Compliance: Premium, Sanctions risk, Government affiliate, KYC, AML review
- Payment Systems: SWIFT, SEPA, IBAN, Visa, Mastercard, Apple Pay, Google Pay, Multi-currency
- Financial Products: Loan support, Mortgage, Savings, Investment tools, Concierge
- Banking Services: Branch network, ATM network, E-signature, Video verification, Tax reporting, FATCA, CRS
- Card Services: Card issuing, Card acquiring, Deposit insurance
- Account Types: Escrow, Joint accounts, Wallet accounts, Private banking
- International: Cross-border payments, Offshore link, Trade finance, International transfers, Beneficiary check, Device trust

**Badge design:**
- Icon (Font Awesome) + label + status indicator
- Color coding: Green background for available, red for unavailable, amber for partial/warning
- Responsive grid: 6 columns desktop, 3 tablet, 2 mobile

**Markup structure:**
```html
<section class="scene scene-feature-matrix">
  <div class="scene-inner">
    <h2 class="scene-section-title">Standardized Attributes</h2>
    <div class="feature-badge-grid">
      @foreach (var feature in GetStandardFeatureStatuses())
      {
        <div class="feature-badge-item status-@feature.Status.ToString().ToLower()">
          <i class="fas fa-@feature.Icon feature-badge-icon"></i>
          <span class="feature-badge-label">@feature.Label</span>
          @if (feature.Status == FeatureStatus.Available)
          {
            <i class="fas fa-check-circle status-indicator"></i>
          }
          else if (feature.Status == FeatureStatus.Unavailable)
          {
            <i class="fas fa-times-circle status-indicator"></i>
          }
          else if (feature.Status == FeatureStatus.Partial)
          {
            <i class="fas fa-minus-circle status-indicator"></i>
          }
        </div>
      }
    </div>
  </div>
</section>
```

### Scene 5: Fee Breakdown Scene (New)

**Layout:** Grouped fee cards + fee comparison bar chart at bottom

**Content:** Fee sections from `GetGroupedFees()`, comparison data from `CalculateFeeComparisonData()`

**Fee sections:**
- Accounts & Maintenance
- Transfers
- Specialized Payments
- Card Services
- ATM & Cash
- Punitive & Admin

**Highlighted fees:** FX markup, key transfer percentages (larger display, accent background)

**Markup structure:**
```html
<section class="scene scene-fee-breakdown">
  <div class="scene-inner">
    <h2 class="scene-section-title">Fee Breakdown</h2>
    
    <div class="fee-sections-grid">
      @foreach (var section in GetGroupedFees())
      {
        <div class="fee-section-card">
          <h3 class="fee-section-title">@section.Key</h3>
          <div class="fee-items">
            @foreach (var fee in section.Value)
            {
              <div class="fee-item @(fee.highlighted ? "fee-highlighted" : "")">
                <span class="fee-label">@fee.label</span>
                <span class="fee-value">@fee.value</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
    
    <!-- Fee comparison chart -->
    <div class="fee-comparison-section">
      <h3>Fee Comparison</h3>
      <svg viewBox="0 0 600 200" class="fee-comparison-chart">
        @foreach (var category in CalculateFeeComparisonData())
        {
          <!-- Horizontal bar with label, colored by level -->
        }
      </svg>
    </div>
  </div>
</section>
```

### Scene 6: Charts & Analytics Scene (Existing)

**No changes** - Keep existing implementation with rating chart, view chart, transaction roadmap, quick actions

## Design System

### CSS Architecture

**File:** `wwwroot/css/bank-detail-scenes.css`

**Structure:**
1. CSS custom properties (colors, typography, spacing)
2. Base card styles
3. Scene-specific sections
4. Responsive grids and breakpoints
5. Dark theme optimizations

**Custom Properties:**
```css
:root {
  /* Colors */
  --scene-card-bg: rgba(255, 255, 255, 0.08);
  --scene-card-border: rgba(255, 255, 255, 0.15);
  --scene-card-bg-hover: rgba(255, 255, 255, 0.12);
  --status-available: #34C759;
  --status-unavailable: #FF3B30;
  --status-partial: #FF9500;
  
  /* Typography */
  --hero-number-size: 72px;
  --card-value-size: 36px;
  --card-label-size: 13px;
  
  /* Spacing */
  --scene-card-padding: 24px;
  --scene-card-radius: 12px;
}

@media (max-width: 768px) {
  :root {
    --hero-number-size: 48px;
    --card-value-size: 28px;
    --scene-card-padding: 16px;
  }
}
```

### Typography Scale

- **Hero numbers:** `font-size: var(--hero-number-size); font-weight: 700; line-height: 1.1;`
- **Card values:** `font-size: var(--card-value-size); font-weight: 700;`
- **Labels:** `font-size: var(--card-label-size); font-weight: 500; text-transform: uppercase; letter-spacing: 0.8px; opacity: 0.7;`
- **Body text:** `font-size: 14-16px; font-weight: 400;`
- **Font family:** `-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif`

### Color Palette

**Card Styling:**
- Background: `rgba(255, 255, 255, 0.08)` with `backdrop-filter: blur(20px)`
- Border: `1px solid rgba(255, 255, 255, 0.15)`
- Hover background: `rgba(255, 255, 255, 0.12)`

**Status Colors:**
- Success/Available: `#34C759` (green)
- Alert/Unavailable: `#FF3B30` (red)
- Warning/Partial: `#FF9500` (amber)
- Bank accent: Use `_bank.Theme?.AccentColor` or default `#007AFF`

**Text:**
- Primary: `var(--text-primary)` (from existing theme)
- Secondary: `var(--text-secondary)` (from existing theme)

### Card Design Specs

**Base card:**
```css
.metric-card-inline, .fee-section-card, .chart-container {
  background: var(--scene-card-bg);
  border: 1px solid var(--scene-card-border);
  border-radius: var(--scene-card-radius);
  padding: var(--scene-card-padding);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.metric-card-inline:hover {
  background: var(--scene-card-bg-hover);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}
```

### Responsive Grid Layouts

**Demo Summary Grid (2x3):**
```css
.demo-summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

@media (max-width: 768px) {
  .demo-summary-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
```

**Feature Badge Grid (dense multi-column):**
```css
.feature-badge-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

@media (max-width: 768px) {
  .feature-badge-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
```

**Fee Sections Grid:**
```css
.fee-sections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

@media (max-width: 768px) {
  .fee-sections-grid {
    grid-template-columns: 1fr;
  }
}
```

## Charts Implementation

### Chart Rendering Approach

All charts rendered as inline SVG in BankDetail.razor markup. No separate chart library dependency.

**Chart Types:**
1. **Line Chart** (Rating Trend, Branches History) - SVG path with data points
2. **Bar Chart** (Client Growth) - SVG rect elements
3. **Horizontal Bar Chart** (Fee Comparison) - SVG rect with labels

### SVG Chart Structure

**Line Chart Example:**
```html
<svg viewBox="0 0 400 200" class="chart-svg">
  <!-- Y-axis labels -->
  <text x="10" y="20" class="chart-axis-label">5.0</text>
  <text x="10" y="200" class="chart-axis-label">4.0</text>
  
  <!-- Data line path -->
  <path d="M 50,160 L 120,145 L 190,125 L 260,110 L 330,95" 
        stroke="var(--bank-accent)" 
        stroke-width="2" 
        fill="none" />
  
  <!-- Data points -->
  @foreach (var point in chartData)
  {
    <circle cx="@point.x" cy="@point.y" r="4" fill="var(--bank-accent)" />
  }
  
  <!-- X-axis labels -->
  @foreach (var label in xLabels)
  {
    <text x="@label.x" y="195" class="chart-axis-label">@label.text</text>
  }
</svg>
```

### Chart Styling

```css
.chart-svg {
  width: 100%;
  height: auto;
  max-height: 300px;
}

.chart-axis-label {
  font-size: 11px;
  fill: var(--text-secondary);
  font-family: var(--font-system);
}

.chart-container {
  padding: 20px;
  background: var(--scene-card-bg);
}

.chart-container h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}
```

### Historical Data Generation Algorithm

```csharp
private List<(string period, int value)> GenerateMockHistoricalData(int currentValue, int dataPoints)
{
    var result = new List<(string period, int value)>();
    var random = new Random();
    var currentYear = DateTime.Now.Year;
    
    // Calculate starting value (70-75% of current)
    var startValue = (int)(currentValue * 0.72);
    var increment = (currentValue - startValue) / (dataPoints - 1);
    
    for (int i = 0; i < dataPoints; i++)
    {
        // Add random variation (±10%)
        var variation = (int)(increment * (random.NextDouble() * 0.2 - 0.1));
        var value = startValue + (increment * i) + variation;
        
        // Period labels
        var period = i < dataPoints - 1 
            ? $"{currentYear - (dataPoints - 1) + i}" 
            : $"Q1 {currentYear}";
        
        result.Add((period, Math.Max(0, value)));
    }
    
    return result;
}
```

## Scene Navigation Updates

### Scene Labels Array

Update `_sceneLabels` in BankDetail.razor.cs:
```csharp
private List<string> _sceneLabels = new()
{
    "Hero",
    "Summary",
    "Analytics",
    "Attributes",
    "Fees",
    "Charts"
};
```

### Scene Count

Update scene navigation logic to handle 6 scenes:
- Scene dots: Render 6 dots
- Scene HUD: Display "1 / 6", "2 / 6", etc.
- ScrollToScene(int index): Support indices 0-5
- HasNextScene(int index): Return true for indices 0-4

## Localization

### New Localization Keys

Add to all 5 language resource files (`Resources/Strings.*.json`):

**Scene Titles:**
- `page.bankDetail.demoSummary.title` → "Summary Overview"
- `page.bankDetail.detailedAnalytics.title` → "Detailed Analytics"
- `page.bankDetail.standardizedAttributes.title` → "Standardized Attributes"
- `page.bankDetail.feeBreakdown.title` → "Fee Breakdown"

**Metric Labels:**
- `metrics.cardSystems` → "Card Systems"
- `metrics.currencies` → "Currencies"
- `metrics.branches` → "Branches"
- `metrics.commissions` → "Commissions"
- `metrics.swiftAvailability` → "SWIFT"
- `metrics.onlineBanking` → "Online Banking"

**Feature Labels** (sample):
- `feature.swift` → "SWIFT"
- `feature.sepa` → "SEPA"
- `feature.iban` → "IBAN"
- `feature.applePay` → "Apple Pay"
- `feature.googlePay` → "Google Pay"
- (40+ more feature labels)

**Fee Section Titles:**
- `fees.accountsMaintenance` → "Accounts & Maintenance"
- `fees.transfers` → "Transfers"
- `fees.specializedPayments` → "Specialized Payments"
- `fees.cardServices` → "Card Services"
- `fees.atmCash` → "ATM & Cash"
- `fees.punitive` → "Punitive & Admin"

**Chart Labels:**
- `chart.ratingTrend.title` → "Rating Trend"
- `chart.clientGrowth.title` → "Client Growth"
- `chart.branchesHistory.title` → "Branches History"
- `chart.feeComparison.title` → "Fee Comparison"

**Status Labels:**
- `status.available` → "Available"
- `status.unavailable` → "Not Available"
- `status.partial` → "Partially Supported"
- `status.supported` → "Supported"

## Implementation Order

1. **CSS Foundation** - Create bank-detail-scenes.css with custom properties, base card styles, grids
2. **Helper Methods** - Implement all data transformation methods in BankDetail.razor.cs
3. **Hero Scene Update** - Add hero numbers section, remove old tiles
4. **Demo Summary Scene** - Add new scene with 2x3 metric grid
5. **Detailed Analytics Scene** - Add charts and detailed metrics grid
6. **Feature Matrix Update** - Replace with badge grid implementation
7. **Fee Breakdown Scene** - Add fee cards and comparison chart
8. **Scene Navigation** - Update labels, dots, HUD for 6 scenes
9. **Localization** - Add all keys to 5 language files
10. **Responsive Testing** - Test at mobile/tablet/desktop breakpoints

## Success Criteria

- [ ] All 6 scenes render without errors
- [ ] Scene navigation works correctly (dots, HUD, arrows, scroll)
- [ ] Missing data shows "N/A" or hides gracefully (no exceptions)
- [ ] Charts render with mock historical data
- [ ] Feature badge grid shows 40-50 standard features with status
- [ ] Fee breakdown groups all fees correctly
- [ ] Responsive layouts work at 375px, 768px, 1920px viewports
- [ ] Dark theme looks polished, matches mockup aesthetic
- [ ] All text uses localization keys
- [ ] Existing Charts scene remains functional

## Non-Goals (Out of Scope)

- Extending the BankProfile domain model with new fields
- Adding real historical data persistence (using mock generation)
- Testing and accessibility improvements (deferred)
- Light theme optimization (dark theme primary)
- Separate reusable components (inline approach chosen)
- Affecting other pages beyond BankDetail

## Notes

- Scene-inline approach means BankDetail.razor will grow significantly (~1000-1200 lines)
- All styling isolated to bank-detail-scenes.css to avoid side effects on other pages
- Fixed feature list means all banks show same badges, just with different statuses
- Mock historical data generation uses simple interpolation, not statistical modeling
- Charts are basic SVG, no interactivity or tooltips in initial implementation
