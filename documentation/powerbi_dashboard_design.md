# Power BI Dashboard Design & QA Specification

## 1. Overview & Granularity Architecture

The Power BI solution (`powerbi/HCL_Website_Traffic_Analysis.pbip`) implements a three-page executive and analytical dashboard built on two **intentionally separate** tables with no relationship between them:

| Table | Granularity | Scope | Key Formatting Rules |
|---|---|---|---|
| `daily_website_traffic` | Daily aggregate | 1 Nov 2020 – 31 Jan 2021 (92 days) | `traffic_date` typed as `Date` |
| `event_level_sample` | Individual GA4 event | 1 Nov 2020 only (31,272 events) | `user_pseudo_id` preserved as `Text`; `event_date` typed as `Date` |

Keeping the tables unlinked prevents invalid cross-grain filtering and protects against mixing 92-day daily metrics with 1-day event-level observations.

## 2. Visual Design System (`HCL_Analytics_Theme.json`)

- **Canvas:** `1920 × 1080` (`FitToPage`) with `32px` outer margins and `18px` gutters.
- **Background:** `#FAF7F2` canvas with `#FFFFFF` visual cards, `1px` `#D9D2C5` borders, `8px` corner radius, and subtle Forest Green drop shadows.
- **Color Palette:**
  - **Primary — Forest Green (`#1F3D2B`):** Headers, primary metrics, primary chart series, active navigation pills, table headers.
  - **Secondary — Sand Beige (`#E8DCC4`):** Inactive navigation pills, footer scope banners, secondary surface accents.
  - **Accent — Electric Purple (`#8B5CF6`):** Used sparingly for highlighted KPIs, secondary comparison series, and data-quality anomaly callouts (`add_to_cart = 1` vs `begin_checkout = 95`).
- **Line Chart Rule:** Straight-line interpolation (`lineChartType: "linear"`) is enforced across `lineChart` and `areaChart` to prevent smoothing distortion.

## 3. Three-Page Layout & Visual Mapping

### Page 1 — `Traffic Overview` (`92-Day Daily Scope`)
- **Controls:** Unified `pageNavigator` (`x=930, y=29, w=580, h=64`, horizontal pills) + `Between` date range slicer on `daily_website_traffic[traffic_date]`.
- **KPI Row (6 cards):** `Total Events` (4,295,584), `Total Page Views` (1,350,428), `Total Users (Daily Sum)` (319,066), `Total Sessions (Daily Sum)` (360,974), `Average Daily Users` (3,468.11), `Average Daily Sessions` (3,923.63).
- **Main Trend:** `Daily Website Page Views` (`areaChart`, X = `traffic_date`, Y = `[Total Page Views]`, dynamic title `[Dynamic Page Views Title]`, dynamic subtitle `[Dynamic Period Subtitle]`, with `Total Events`, `Total Users (Daily Sum)`, and `Total Sessions (Daily Sum)` tooltips).
- **Supporting Visuals:**
  - `Daily Users vs Daily Sessions` (`lineChart`, Y = `[Total Sessions (Daily Sum)]`, `[Total Users (Daily Sum)]`, with `Total Page Views` and `Page Views per Session (Daily Ratio)` tooltips)
  - `Daily Total Events — Volatility & Peak Surge` (`clusteredColumnChart`, X = `traffic_date`, Y = `[Total Events]`, conditional surge color `[Daily Event Spike Color]` highlighting `>= 75,000` events/day in Electric Purple `#8B5CF6`, with `Total Page Views` and `Events per Session (Daily Ratio)` tooltips)
  - `Monthly Traffic Summary` (`tableEx`, chronological `Year` + `Month` breakdown with `[Days in Selection]`, sums, and daily averages)

### Page 2 — `User Behaviour` (`1-Day Event-Level Sample: 1 Nov 2020 Only`)
- **Controls:** Identical `pageNavigator` placement (`x=930, y=29, w=580, h=64`) + top-right 1-day scope badge (`x=1528, y=18, w=360, h=86`).
- **KPI Row (5 cards):** `Sample Events (1 Nov)` (31,272), `Sample Distinct Users` (2,365), `Sample GA4 Sessions` (2,625), `Single-Page Session Rate` (57.10%), `Events / GA4 Session` (11.91).
- **Analytical Visuals:**
  - `Event Distribution by Event Type` (`clusteredBarChart`, `event_name` vs `[Sample Total Events]`, cross-filters cleanly with `KEEPFILTERS`-enabled `[Sample Page Views]`)
  - `Top 10 Page Locations — Where Activity Concentrated` (`clusteredBarChart`, Top 10 filter on `page_location` by `[Sample Page Views]`, dynamic subtitle `[Sample Event Focus Subtitle]`, tooltips for `Sample Total Events`, `Sample GA4 Sessions`, and `Sample Distinct Users`)
  - `Event Activity & Engagement Breakdown` (`tableEx` with events, users, GA4 sessions, total engagement minutes, and average seconds per recorded event)
  - `INSIGHT 01`–`INSIGHT 04` Callout Panel (`textbox` highlighting `57.10%` single-page session rate, `2,625` vs `2,592` sessions, 1-day isolation, and non-equivalence to GA4 bounce rate)

### Page 3 — `Conversion Analysis` (`1-Day Event-Level Sample: 1 Nov 2020 Only`)
- **Controls:** Identical `pageNavigator` placement (`x=930, y=29, w=580, h=64`) + top-right instrumentation-warning scope badge (`x=1528, y=18, w=360, h=86`).
- **KPI Row (6 stage cards, labelled Event-Presence):** `1. View Item (Presence)` (537), `2. Add to Cart (Presence)` (1 — Electric Purple anomaly flag), `3. Begin Checkout (Presence)` (95), `4. Add Shipping (Presence)` (95), `5. Add Payment (Presence)` (29), `6. Purchase (Presence)` (13).
- **Analytical Visuals:**
  - `Event Presence by Conversion Stage` (`clusteredBarChart`, 6 conversion events vs `[Sample GA4 Sessions]`, conditional Electric Purple `#8B5CF6` anomaly color via `[Conversion Stage Bar Color]`)
  - `Event Volume vs Unique Session Presence` (`clusteredBarChart` horizontal grouped comparison with data labels separating event volume from unique sessions)
  - `Conversion Event-Presence Summary` (`tableEx` aligned with `oracle_sql/05_conversion_funnel.sql`)
  - `SIGNAL 01`–`SIGNAL 03` Callout Panel (`textbox` highlighting the `add_to_cart = 1` vs `begin_checkout = 95` potential tracking anomaly, non-chronological presence scope, and 1-day public GA4 boundaries)

## 4. Power BI Desktop Verification & `.pbix` Sync Checklist

Because `HCL_Website_Traffic_Analysis.pbix` stores a compiled binary VertiPaq `DataModel`, updates authored in `.pbip` (TMDL + PBIR) must be opened in Power BI Desktop to refresh and re-save `.pbix`:

1. Open `powerbi/HCL_Website_Traffic_Analysis.pbip` in Microsoft Power BI Desktop.
2. Confirm no data-load or DAX formula errors appear; click **Refresh** to ensure `daily_website_traffic` and `event_level_sample` load from `data/` and evaluate all 36 DAX measures.
3. Visually inspect all three pages (`Traffic Overview`, `User Behaviour`, `Conversion Analysis`) at 16:9 desktop and Fit-to-Page view for text clipping, label wrapping, and cross-filtering behavior.
4. Confirm KPI card numbers match the validated totals (`4,295,584`, `1,350,428`, `319,066`, `360,974`, `3,468.11`, `3,923.63`, `31,272`, `2,365`, `2,625`, `57.10%`, `537`, `1`, `95`, `95`, `29`, `13`).
5. Use **File → Save as** (or export `.pbix`) to update `powerbi/HCL_Website_Traffic_Analysis.pbix` cleanly without touching `HCL_Website_Traffic_Analysis_Backup.pbix`.
