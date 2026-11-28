import {
  fmtDec,
  fmtInt,
  renderAreaLineChart,
  renderColumnChart,
  renderGroupedHorizontalBarChart,
  renderHorizontalBarChart,
  renderMultiLineChart,
} from "./charts.js";

function kpiCard({
  label,
  value,
  context,
  theme = "forest",
  badgeText = null,
  isAnomaly = false,
  isSelected = false,
  onClick = null,
}) {
  const card = document.createElement("div");
  card.className = `kpi-card theme-${theme}`;
  if (isAnomaly) card.classList.add("is-anomaly");
  if (isSelected) card.classList.add("is-selected");
  if (onClick) {
    card.classList.add("is-clickable");
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", String(isSelected));
    card.addEventListener("click", onClick);
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        onClick();
      }
    });
  }

  const hdr = document.createElement("div");
  hdr.className = "kpi-card-header";
  const lbl = document.createElement("span");
  lbl.className = "kpi-label";
  lbl.textContent = label;
  hdr.appendChild(lbl);

  if (badgeText) {
    const b = document.createElement("span");
    b.className = `kpi-stage-pill${isAnomaly ? " is-warning" : ""}`;
    b.textContent = badgeText;
    hdr.appendChild(b);
  }

  const val = document.createElement("div");
  val.className = "kpi-value";
  val.textContent = value;

  const ctx = document.createElement("div");
  ctx.className = "kpi-context";
  ctx.textContent = context;

  card.append(hdr, val, ctx);
  return card;
}

function heatBg(val, maxVal, rgba = "rgba(31, 61, 43, 0.11)") {
  const pct = maxVal > 0 ? Math.min(100, Math.round((val / maxVal) * 100)) : 0;
  return `background: linear-gradient(90deg, transparent ${100 - pct}%, ${rgba} ${100 - pct}%);`;
}

function createPanel(title, subtitle, legendItems = [], extraClass = "") {
  const panel = document.createElement("section");
  panel.className = `card-panel ${extraClass}`.trim();

  const header = document.createElement("div");
  header.className = "panel-header";

  const left = document.createElement("div");
  const h = document.createElement("h2");
  h.className = "panel-title";
  h.textContent = title;
  const sub = document.createElement("p");
  sub.className = "panel-subtitle";
  sub.textContent = subtitle;
  left.append(h, sub);
  header.appendChild(left);

  if (legendItems.length) {
    const leg = document.createElement("div");
    leg.className = "panel-legend";
    for (const [text, color] of legendItems) {
      const item = document.createElement("span");
      item.className = "legend-item";
      const sw = document.createElement("span");
      sw.className = "legend-swatch";
      sw.style.background = color;
      item.append(sw, document.createTextNode(text));
      leg.appendChild(item);
    }
    header.appendChild(leg);
  }

  panel.appendChild(header);
  return panel;
}

/* ==========================================================
   PAGE 1 — TRAFFIC OVERVIEW (92-Day Daily Grain)
========================================================== */
export function renderTrafficView(container, data, state, actions) {
  const allDaily = data.daily_traffic;
  const filteredRows = allDaily.filter((r) => {
    const inDates = r.date >= state.startDate && r.date <= state.endDate;
    const inMonth = !state.selectedMonth || r.monthKey === state.selectedMonth;
    return inDates && inMonth;
  });

  // Dynamic KPI calculations directly from filtered rows
  const days = filteredRows.length;
  const totalEvents = filteredRows.reduce((s, r) => s + r.total_events, 0);
  const totalPageViews = filteredRows.reduce((s, r) => s + r.page_views, 0);
  const totalUsersDailySum = filteredRows.reduce((s, r) => s + r.unique_users, 0);
  const totalSessionsDailySum = filteredRows.reduce((s, r) => s + r.unique_sessions, 0);
  const avgDailyUsers = days ? totalUsersDailySum / days : 0;
  const avgDailySessions = days ? totalSessionsDailySum / days : 0;
  const eventsPerSession = totalSessionsDailySum ? totalEvents / totalSessionsDailySum : 0;
  const pvPerSession = totalSessionsDailySum ? totalPageViews / totalSessionsDailySum : 0;
  const pvShare = totalEvents ? (100 * totalPageViews) / totalEvents : 0;
  const sessionsPerUser = totalUsersDailySum ? totalSessionsDailySum / totalUsersDailySum : 0;

  const activeStart = days ? filteredRows[0].date : state.startDate;
  const activeEnd = days ? filteredRows[days - 1].date : state.endDate;

  // Coordinated Gradient KPI Grid (6 cards)
  const kpiGrid = document.createElement("div");
  kpiGrid.className = "kpi-grid kpi-grid-6";
  kpiGrid.append(
    kpiCard({ label: "Total Events", value: fmtInt(totalEvents), context: `${days} days · ${fmtDec(eventsPerSession)} events / session`, theme: "forest" }),
    kpiCard({ label: "Total Page Views", value: fmtInt(totalPageViews), context: `${fmtDec(pvShare, 1)}% of events · ${fmtDec(pvPerSession)} views / sess`, theme: "emerald" }),
    kpiCard({ label: "Total Users (Daily Sum)", value: fmtInt(totalUsersDailySum), context: "Sum of daily unique users (not period distinct)", theme: "blue" }),
    kpiCard({ label: "Total Sessions (Daily Sum)", value: fmtInt(totalSessionsDailySum), context: "Sum of daily sessions (not period distinct)", theme: "teal" }),
    kpiCard({ label: "Average Daily Users", value: fmtDec(avgDailyUsers), context: `Mean daily unique users (${days} days)`, theme: "gold" }),
    kpiCard({ label: "Average Daily Sessions", value: fmtDec(avgDailySessions), context: `Mean daily sessions (${fmtDec(sessionsPerUser)} / user)`, theme: "purple" })
  );
  container.appendChild(kpiGrid);

  // Middle Row: Daily Website Page Views (65%) + Daily Users vs Daily Sessions (35%)
  const midGrid = document.createElement("div");
  midGrid.className = "panel-grid grid-65-35";

  const pvPanel = createPanel(
    `Daily Website Page Views — ${activeStart} to ${activeEnd}`,
    `Active Period • ${days} Days • Unsmoothed linear daily trend`,
    [["Daily Page Views", "#1F3D2B"]]
  );
  const pvHost = document.createElement("div");
  pvHost.className = "chart-host";
  pvPanel.appendChild(pvHost);

  const usPanel = createPanel(
    "Daily Users vs Daily Sessions",
    `Daily distinct counts over ${days} days • Avg ${fmtDec(sessionsPerUser)} sessions per daily user`,
    [
      ["Daily Sessions", "#087EA4"],
      ["Daily Users", "#8B5CF6"],
    ]
  );
  const usHost = document.createElement("div");
  usHost.className = "chart-host";
  usPanel.appendChild(usHost);

  midGrid.append(pvPanel, usPanel);
  container.appendChild(midGrid);

  // Bottom Row: Daily Total Events (50%) + Monthly Traffic Summary (50%)
  const botGrid = document.createElement("div");
  botGrid.className = "panel-grid grid-50-50";

  const spikeThresh = data.metadata.spike_threshold_events;
  const spikeCount = filteredRows.filter((r) => r.total_events >= spikeThresh).length;
  const evPanel = createPanel(
    "Daily Total Events — Volatility & Peak Surge",
    spikeCount > 0
      ? `Purple highlights ${spikeCount} surge day(s) >= ${fmtInt(spikeThresh)} events (08–11 Dec 2020 peak)`
      : `All recorded GA4 events per day (${days} days in selection)`,
    [
      ["Normal Day", "#1F3D2B"],
      [`High Volume (>=${fmtInt(spikeThresh)})`, "#8B5CF6"],
    ]
  );
  const evHost = document.createElement("div");
  evHost.className = "chart-host";
  evPanel.appendChild(evHost);

  // Monthly Traffic Summary (with subtle heatmap cells)
  const dateOnlyRows = allDaily.filter((r) => r.date >= state.startDate && r.date <= state.endDate);
  const monthMap = new Map();
  for (const r of dateOnlyRows) {
    if (!monthMap.has(r.monthKey)) {
      monthMap.set(r.monthKey, {
        monthKey: r.monthKey,
        monthLabel: r.monthLabel,
        days: 0,
        total_events: 0,
        page_views: 0,
        unique_users: 0,
        unique_sessions: 0,
      });
    }
    const m = monthMap.get(r.monthKey);
    m.days += 1;
    m.total_events += r.total_events;
    m.page_views += r.page_views;
    m.unique_users += r.unique_users;
    m.unique_sessions += r.unique_sessions;
  }
  const monthRows = Array.from(monthMap.values());
  const maxMonthEvents = Math.max(1, ...monthRows.map((m) => m.total_events));
  const maxMonthPV = Math.max(1, ...monthRows.map((m) => m.page_views));

  const tblPanel = createPanel(
    "Monthly Traffic Summary (Click Row to Cross-Filter)",
    "Chronological summary • Daily user & session sums are not period-wide distinct totals"
  );
  const tblWrap = document.createElement("div");
  tblWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "analytics-table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Month</th>
        <th class="num">Days</th>
        <th class="num">Total Events</th>
        <th class="num">Page Views</th>
        <th class="num">Users (Daily Sum)</th>
        <th class="num">Sessions (Daily Sum)</th>
        <th class="num">Avg Daily Users</th>
        <th class="num">Avg Daily Sessions</th>
      </tr>
    </thead>
    <tbody></tbody>
    <tfoot></tfoot>
  `;
  const tbody = table.querySelector("tbody");
  for (const m of monthRows) {
    const tr = document.createElement("tr");
    tr.className = "is-clickable" + (state.selectedMonth === m.monthKey ? " is-selected" : "");
    tr.tabIndex = 0;
    tr.setAttribute("aria-pressed", String(state.selectedMonth === m.monthKey));
    tr.innerHTML = `
      <td><strong>${m.monthLabel}</strong></td>
      <td class="num">${m.days}</td>
      <td class="num heat-cell" style="${heatBg(m.total_events, maxMonthEvents)}">${fmtInt(m.total_events)}</td>
      <td class="num heat-cell" style="${heatBg(m.page_views, maxMonthPV, "rgba(16, 185, 129, 0.14)")}">${fmtInt(m.page_views)}</td>
      <td class="num">${fmtInt(m.unique_users)}</td>
      <td class="num">${fmtInt(m.unique_sessions)}</td>
      <td class="num">${fmtDec(m.unique_users / m.days)}</td>
      <td class="num">${fmtDec(m.unique_sessions / m.days)}</td>
    `;
    const toggle = () => actions.toggleMonth(m.monthKey);
    tr.addEventListener("click", toggle);
    tr.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggle();
      }
    });
    tbody.appendChild(tr);
  }

  const tfoot = table.querySelector("tfoot");
  tfoot.innerHTML = `
    <tr>
      <td>Active Selection</td>
      <td class="num">${days}</td>
      <td class="num">${fmtInt(totalEvents)}</td>
      <td class="num">${fmtInt(totalPageViews)}</td>
      <td class="num">${fmtInt(totalUsersDailySum)}</td>
      <td class="num">${fmtInt(totalSessionsDailySum)}</td>
      <td class="num">${fmtDec(avgDailyUsers)}</td>
      <td class="num">${fmtDec(avgDailySessions)}</td>
    </tr>
  `;
  tblWrap.appendChild(table);
  tblPanel.appendChild(tblWrap);

  botGrid.append(evPanel, tblPanel);
  container.appendChild(botGrid);

  // Render SVG Charts
  renderAreaLineChart(pvHost, filteredRows, {
    valueKey: "page_views",
    stroke: "#1F3D2B",
    ariaLabel: "Daily Website Page Views",
    tooltipBuilder: (r) => [
      ["Page Views", fmtInt(r.page_views)],
      ["Total Events", fmtInt(r.total_events)],
      ["Daily Users", fmtInt(r.unique_users)],
      ["Daily Sessions", fmtInt(r.unique_sessions)],
    ],
  });

  renderMultiLineChart(usHost, filteredRows, {
    ariaLabel: "Daily Users vs Daily Sessions",
    series: [
      { key: "unique_sessions", label: "Daily Sessions", color: "#087EA4" },
      { key: "unique_users", label: "Daily Users", color: "#8B5CF6" },
    ],
    tooltipBuilder: (r) => [
      ["Daily Sessions", fmtInt(r.unique_sessions)],
      ["Daily Users", fmtInt(r.unique_users)],
      ["Sessions / User", fmtDec(r.unique_users ? r.unique_sessions / r.unique_users : 0)],
      ["Page Views", fmtInt(r.page_views)],
    ],
  });

  renderColumnChart(evHost, filteredRows, {
    valueKey: "total_events",
    spikeThreshold: spikeThresh,
    ariaLabel: "Daily Total Events",
    tooltipBuilder: (r, isSpike) => [
      ["Total Events", fmtInt(r.total_events)],
      ["Page Views", fmtInt(r.page_views)],
      ["Events / Session", fmtDec(r.unique_sessions ? r.total_events / r.unique_sessions : 0)],
      ["Classification", isSpike ? "High-Volume Surge (>=75k)" : "Standard Daily Volume"],
    ],
  });
}

/* ==========================================================
   PAGE 2 — USER BEHAVIOUR (1-Day Event Sample: 01 Nov 2020)
========================================================== */
export function renderBehaviourView(container, data, state, actions) {
  const sample = data.event_sample;
  const selEvent = state.selectedEvent;
  const selLoc = state.selectedLocation;

  // Scope Reminder Banner
  const banner = document.createElement("div");
  banner.className = "scope-alert-banner";
  banner.innerHTML = `
    <div>
      <strong>1-Day Event-Level Sample Only (01 Nov 2020):</strong>
      Kept intentionally isolated from the 92-day daily dataset. Do not generalize 1-day counts to the full 92-day period.
    </div>
    <span class="badge badge-sample">GA4 Session Key: (user_pseudo_id, ga_session_id)</span>
  `;
  container.appendChild(banner);

  // Determine active KPI summary based on cross-filter state
  let activeSummary = sample.overall;
  let activeEventRows = sample.event_types;
  let scopeContextLabel = "01 Nov 2020 sample";

  if (selEvent && sample.per_event_slices[selEvent]) {
    activeSummary = sample.per_event_slices[selEvent].summary;
    scopeContextLabel = `Filtered by event: ${selEvent}`;
  } else if (selLoc && sample.per_location_slices[selLoc]) {
    activeSummary = sample.per_location_slices[selLoc].summary;
    activeEventRows = sample.per_location_slices[selLoc].event_types;
    scopeContextLabel = `Filtered by URL`;
  }

  const avgEventsPerSess = activeSummary.ga4_sessions
    ? activeSummary.events / activeSummary.ga4_sessions
    : 0;
  const avgPvPerSess = activeSummary.ga4_sessions
    ? activeSummary.page_views / activeSummary.ga4_sessions
    : 0;

  // Coordinated Gradient KPI Grid (5 cards)
  const kpiGrid = document.createElement("div");
  kpiGrid.className = "kpi-grid kpi-grid-5";
  kpiGrid.append(
    kpiCard({ label: "Sample Total Events", value: fmtInt(activeSummary.events), context: scopeContextLabel, theme: "forest" }),
    kpiCard({ label: "Sample Distinct Users", value: fmtInt(activeSummary.distinct_users), context: "Unique user_pseudo_id (Text)", theme: "blue" }),
    kpiCard({
      label: "Sample GA4 Sessions",
      value: fmtInt(activeSummary.ga4_sessions),
      context: selEvent || selLoc ? `Sessions matching filter` : `30-min reconstructed: ${fmtInt(sample.overall.reconstructed_sessions)}`,
      theme: "teal",
    }),
    kpiCard({
      label: "Single-Page Session Rate",
      value: `${fmtDec(activeSummary.single_page_session_rate)}%`,
      context: `${fmtInt(activeSummary.single_page_sessions)} / ${fmtInt(activeSummary.ga4_sessions)} sessions — NOT GA4 bounce rate`,
      theme: "purple",
      badgeText: "Project Metric",
    }),
    kpiCard({
      label: "Events / GA4 Session",
      value: fmtDec(avgEventsPerSess),
      context: `${fmtDec(avgPvPerSess)} page_view/sess · ${fmtDec(activeSummary.avg_engagement_sec_per_session)}s eng`,
      theme: "gold",
    })
  );
  container.appendChild(kpiGrid);

  // Middle Row: Event Distribution + Top 10 Page Locations
  const midGrid = document.createElement("div");
  midGrid.className = "panel-grid grid-50-50";

  const evPanel = createPanel(
    "Event Distribution by Event Type (01 Nov 2020)",
    selLoc ? `Events recorded at selected URL • Click a bar to switch filter` : `Click any event bar to inspect where activity concentrated`,
    [
      ["Event Count", "#1F3D2B"],
      ["Selected Event", "#8B5CF6"],
    ]
  );
  const evHost = document.createElement("div");
  evHost.className = "chart-host is-tall";
  evPanel.appendChild(evHost);

  // Top 10 Page Locations: Preserve KEEPFILTERS(event_name = "page_view") semantics!
  let locTitle = "Top 10 Page Locations — Page Views (01 Nov 2020)";
  let locSubtitle = "KEEPFILTERS(event_name = 'page_view') • Click any URL bar to cross-filter events & KPIs";
  let locItems = sample.top_pages_page_view;
  let locValueKey = "page_views";

  if (selEvent && selEvent !== "page_view") {
    const slice = sample.per_event_slices[selEvent];
    locTitle = `Where '${selEvent}' Occurred — Top 10 Page Locations`;
    locSubtitle = `Sample Page Views (KEEPFILTERS) = 0 for '${selEvent}'; showing '${selEvent}' event counts by URL`;
    locItems = slice ? slice.top_locations : [];
    locValueKey = "events";
  } else if (selEvent === "page_view") {
    locTitle = "Top 10 Page Locations — Active Filter: page_view";
    locSubtitle = `9,767 page_view events across ${fmtInt(sample.overall.distinct_page_locations)} raw URLs (01 Nov 2020)`;
  }

  const locPanel = createPanel(locTitle, locSubtitle, [
    [selEvent && selEvent !== "page_view" ? `${selEvent} Events` : "Page Views", "#087EA4"],
    ["Selected URL", "#8B5CF6"],
  ]);
  const locHost = document.createElement("div");
  locHost.className = "chart-host is-tall";
  locPanel.appendChild(locHost);

  midGrid.append(evPanel, locPanel);
  container.appendChild(midGrid);

  // Bottom Row: Event Activity & Engagement Table + 4 Insight Callouts
  const botGrid = document.createElement("div");
  botGrid.className = "panel-grid grid-50-50";
  const maxEv = Math.max(1, ...activeEventRows.map((r) => r.events));

  const tblPanel = createPanel(
    "Event Activity & Engagement Breakdown (01 Nov 2020)",
    "Engagement reflects non-null engagement_time_msec records • Click a row to cross-filter"
  );
  const tblWrap = document.createElement("div");
  tblWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "analytics-table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Event Name</th>
        <th class="num">Events</th>
        <th class="num">Distinct Users</th>
        <th class="num">GA4 Sessions</th>
        <th class="num">Engagement (Min)</th>
        <th class="num">Avg Sec (Rec)</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = table.querySelector("tbody");
  for (const row of activeEventRows) {
    const tr = document.createElement("tr");
    tr.className = "is-clickable" + (selEvent === row.event_name ? " is-selected" : "");
    tr.tabIndex = 0;
    tr.innerHTML = `
      <td><strong>${row.event_name}</strong></td>
      <td class="num heat-cell" style="${heatBg(row.events, maxEv)}">${fmtInt(row.events)}</td>
      <td class="num">${fmtInt(row.distinct_users)}</td>
      <td class="num">${fmtInt(row.ga4_sessions)}</td>
      <td class="num">${fmtDec(row.engagement_minutes, 1)}</td>
      <td class="num">${fmtDec(row.avg_engagement_sec_recorded, 2)}</td>
    `;
    const toggle = () => actions.toggleEvent(row.event_name);
    tr.addEventListener("click", toggle);
    tr.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggle();
      }
    });
    tbody.appendChild(tr);
  }
  tblWrap.appendChild(table);
  tblPanel.appendChild(tblWrap);

  const insPanel = createPanel(
    "Behavioural Scope & Analytical Insights",
    "Verified findings from 01 Nov 2020 event-level sample & sessionisation.py"
  );
  const calloutGrid = document.createElement("div");
  calloutGrid.className = "callout-grid";
  calloutGrid.innerHTML = `
    <article class="insight-card">
      <div class="insight-kicker">INSIGHT 01</div>
      <div class="insight-headline">${fmtDec(sample.overall.single_page_session_rate)}% Single-Page Session Rate</div>
      <p class="insight-body">${fmtInt(sample.overall.single_page_sessions)} of ${fmtInt(sample.overall.ga4_sessions)} GA4 sessions had 1 page_view (${fmtInt(sample.overall.multi_page_sessions)} multi-page; ${fmtInt(sample.overall.zero_page_sessions)} zero-page).</p>
    </article>
    <article class="insight-card is-gold">
      <div class="insight-kicker">INSIGHT 02</div>
      <div class="insight-headline">${fmtInt(sample.overall.ga4_sessions)} GA4 vs ${fmtInt(sample.overall.reconstructed_sessions)} Reconstructed</div>
      <p class="insight-body">Python 30-min inactivity rule reconstructs 2,592 sessions (-33) across ${fmtInt(sample.overall.distinct_users)} users (${fmtDec(sample.overall.reconstructed_single_page_rate)}% single-page rate).</p>
    </article>
    <article class="insight-card is-purple">
      <div class="insight-kicker">INSIGHT 03</div>
      <div class="insight-headline">1-Day Event-Level Sample Only</div>
      <p class="insight-body">Covers 01 Nov 2020 (${fmtInt(sample.overall.events)} events; ${fmtDec(sample.overall.engagement_minutes, 1)} engagement min across ${fmtInt(sample.overall.recorded_engagement_events)} timed events).</p>
    </article>
    <article class="insight-card">
      <div class="insight-kicker">INSIGHT 04</div>
      <div class="insight-headline">Not Equivalent to GA4 Bounce Rate</div>
      <p class="insight-body">Project-defined single-page session rate (57.10%) is not official GA4 bounce rate and should be read alongside engagement metrics.</p>
    </article>
  `;
  insPanel.appendChild(calloutGrid);

  botGrid.append(tblPanel, insPanel);
  container.appendChild(botGrid);

  // Render Bar Charts
  renderHorizontalBarChart(evHost, activeEventRows, {
    labelKey: "event_name",
    valueKey: "events",
    selectedKey: selEvent,
    barColor: "#1F3D2B",
    selectedColor: "#8B5CF6",
    onSelect: actions.toggleEvent,
    labelMaxChars: 24,
    ariaLabel: "Event Distribution by Event Type",
    tooltipBuilder: (d) => [
      ["Events", fmtInt(d.events)],
      ["Distinct Users", fmtInt(d.distinct_users)],
      ["GA4 Sessions", fmtInt(d.ga4_sessions)],
      ["Engagement (Min)", fmtDec(d.engagement_minutes, 1)],
    ],
  });

  renderHorizontalBarChart(locHost, locItems, {
    labelKey: "page_location",
    valueKey: locValueKey,
    selectedKey: selLoc,
    barColor: "#087EA4",
    selectedColor: "#8B5CF6",
    onSelect: selEvent && selEvent !== "page_view" ? null : actions.toggleLocation,
    labelMaxChars: 38,
    ariaLabel: "Top 10 Page Locations",
    tooltipBuilder: (d) => {
      const rows = [
        [selEvent && selEvent !== "page_view" ? `${selEvent} Events` : "Page Views (page_view)", fmtInt(d[locValueKey])],
        ["Distinct Users", fmtInt(d.distinct_users)],
        ["GA4 Sessions", fmtInt(d.ga4_sessions)],
      ];
      if (d.total_events !== undefined) rows.push(["All Events on URL", fmtInt(d.total_events)]);
      return rows;
    },
  });
}

/* ==========================================================
   PAGE 3 — CONVERSION ANALYSIS (Event-Presence Analysis)
========================================================== */
export function renderConversionView(container, data, state, actions) {
  const stages = data.conversion_analysis.stages;
  const selStage = state.selectedStage;

  // Scope & Non-Chronological Notice Banner
  const banner = document.createElement("div");
  banner.className = "scope-alert-banner is-anomaly-banner";
  banner.innerHTML = `
    <div>
      <strong>Event-Presence Analysis (01 Nov 2020 Sample Only — Non-Chronological):</strong>
      Counts GA4 sessions containing &ge;1 occurrence of each event. Does not establish sequential customer journey progression.
    </div>
    <span class="badge badge-anomaly">&#9888; Potential Tracking Anomaly: add_to_cart = 1 vs begin_checkout = 95</span>
  `;
  container.appendChild(banner);

  // Stage Journey Header Strip (clearly non-chronological)
  const journeyHdr = document.createElement("div");
  journeyHdr.className = "stage-journey-bar";
  journeyHdr.innerHTML = `
    <span>Event-Presence Stages (Session Presence — Non-Chronological)</span>
    <span>Click any stage card, bar, or row to isolate</span>
  `;
  container.appendChild(journeyHdr);

  // 6 Coordinated Stage KPI Cards
  const stageThemes = {
    view_item: "forest",
    add_to_cart: "purple",
    begin_checkout: "emerald",
    add_shipping_info: "teal",
    add_payment_info: "blue",
    purchase: "gold",
  };
  const kpiGrid = document.createElement("div");
  kpiGrid.className = "kpi-grid kpi-grid-6";
  for (const s of stages) {
    const context = s.is_anomaly
      ? `${fmtInt(s.events)} events · Potential tracking anomaly`
      : s.order === 1
      ? `${fmtInt(s.events)} events · Baseline presence`
      : `${fmtInt(s.events)} events (${fmtDec(s.pct_of_view_item, 1)}% of View Item)`;
    kpiGrid.appendChild(
      kpiCard({
        label: `${s.stage_label} (Presence)`,
        value: fmtInt(s.ga4_sessions),
        context,
        theme: stageThemes[s.event_name] || "forest",
        badgeText: s.is_anomaly ? "⚠ Anomaly" : `Stage 0${s.order}`,
        isAnomaly: s.is_anomaly,
        isSelected: selStage === s.event_name,
        onClick: () => actions.toggleStage(s.event_name),
      })
    );
  }
  container.appendChild(kpiGrid);

  // Middle Row: Event Presence by Stage + Event Volume vs Unique Session Presence
  const midGrid = document.createElement("div");
  midGrid.className = "panel-grid grid-50-50";

  const presPanel = createPanel(
    "Event Presence by Conversion Stage (01 Nov 2020)",
    "Sessions containing >=1 event occurrence • Click stage to highlight across table & chart",
    [
      ["Normal Stage", "#1F3D2B"],
      ["Potential Anomaly (add_to_cart = 1)", "#8B5CF6"],
    ]
  );
  const presHost = document.createElement("div");
  presHost.className = "chart-host is-tall";
  presPanel.appendChild(presHost);

  const compPanel = createPanel(
    "Event Volume vs Unique Session Presence (01 Nov 2020)",
    "Grouped comparison separates repeated event volume (3,380) from unique sessions (537)",
    [
      ["Event Volume", "#C49A5A"],
      ["Unique Session Presence", "#10B981"],
    ]
  );
  const compHost = document.createElement("div");
  compHost.className = "chart-host is-tall";
  compPanel.appendChild(compHost);

  midGrid.append(presPanel, compPanel);
  container.appendChild(midGrid);

  // Bottom Row: Conversion Event-Presence Summary Table + SIGNAL 01-03 Warning Stack
  const botGrid = document.createElement("div");
  botGrid.className = "panel-grid grid-50-50";
  const maxStageSess = Math.max(1, ...stages.map((s) => s.ga4_sessions));

  const tblPanel = createPanel(
    "Conversion Event-Presence Summary (01 Nov 2020)",
    "Matches Oracle SQL 05_conversion_funnel.sql & vw_conversion_funnel"
  );
  const tblWrap = document.createElement("div");
  tblWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "analytics-table";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Stage / Event</th>
        <th class="num">GA4 Sessions</th>
        <th class="num">Recorded Events</th>
        <th class="num">Distinct Users</th>
        <th class="num">Engagement (Min)</th>
        <th class="num">% of View Item</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = table.querySelector("tbody");
  for (const s of stages) {
    const tr = document.createElement("tr");
    tr.className = "is-clickable";
    if (s.is_anomaly) tr.classList.add("is-anomaly-row");
    if (selStage === s.event_name) tr.classList.add("is-selected");
    tr.tabIndex = 0;
    tr.innerHTML = `
      <td><strong>${s.stage_label}</strong> (<code>${s.event_name}</code>)${s.is_anomaly ? ' <span class="badge badge-anomaly">&#9888; Anomaly</span>' : ""}</td>
      <td class="num heat-cell" style="${heatBg(s.ga4_sessions, maxStageSess, s.is_anomaly ? "rgba(139,92,246,0.16)" : "rgba(16,185,129,0.14)")}">${fmtInt(s.ga4_sessions)}</td>
      <td class="num">${fmtInt(s.events)}</td>
      <td class="num">${fmtInt(s.distinct_users)}</td>
      <td class="num">${fmtDec(s.engagement_minutes, 1)}</td>
      <td class="num">${fmtDec(s.pct_of_view_item, 2)}%</td>
    `;
    const toggle = () => actions.toggleStage(s.event_name);
    tr.addEventListener("click", toggle);
    tr.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggle();
      }
    });
    tbody.appendChild(tr);
  }
  tblWrap.appendChild(table);
  tblPanel.appendChild(tblWrap);

  const sigPanel = createPanel(
    "Analytical Integrity & Instrumentation Signals",
    "Required methodological caveats for 01 Nov 2020 conversion presence data",
    [],
    "is-anomaly-panel"
  );
  const sigStack = document.createElement("div");
  sigStack.className = "callout-stack";
  sigStack.innerHTML = `
    <article class="insight-card is-purple">
      <div class="insight-kicker">&#9888; SIGNAL 01 &mdash; Potential Tracking Anomaly</div>
      <div class="insight-headline">add_to_cart = 1 vs begin_checkout = 95</div>
      <p class="insight-body">Only 1 GA4 session (4 events) recorded <code>add_to_cart</code> while 95 sessions (127 events) recorded <code>begin_checkout</code>. Indicates a potential instrumentation issue and does <strong>NOT</strong> prove checkout failure.</p>
    </article>
    <article class="insight-card">
      <div class="insight-kicker">SIGNAL 02 &mdash; Event-Presence Scope</div>
      <div class="insight-headline">Non-Chronological Session Presence</div>
      <p class="insight-body">Stage counts reflect session-level event presence (<code>MAX(CASE WHEN event_name = ...)</code>), not verified step-by-step chronological progression.</p>
    </article>
    <article class="insight-card is-gold">
      <div class="insight-kicker">SIGNAL 03 &mdash; One-Day Sample Boundary</div>
      <div class="insight-headline">01 Nov 2020 Sample Only (13 Purchase Sessions)</div>
      <p class="insight-body">Purchase (13 sessions / 14 events; 0.50% of 2,625 sessions) and conversion presence values belong to the 01 Nov 2020 sample and must not be generalized to the 92-day dataset.</p>
    </article>
  `;
  sigPanel.appendChild(sigStack);

  botGrid.append(tblPanel, sigPanel);
  container.appendChild(botGrid);

  renderHorizontalBarChart(presHost, stages, {
    labelKey: "event_name",
    valueKey: "ga4_sessions",
    selectedKey: selStage,
    anomalyKey: "add_to_cart",
    barColor: "#1F3D2B",
    selectedColor: "#8B5CF6",
    onSelect: actions.toggleStage,
    labelMaxChars: 24,
    rowHeight: 42,
    minHeight: 270,
    ariaLabel: "Event Presence by Conversion Stage",
    tooltipBuilder: (d) => [
      ["Stage", d.stage_label],
      ["GA4 Sessions (Presence)", fmtInt(d.ga4_sessions)],
      ["Recorded Events", fmtInt(d.events)],
      ["Distinct Users", fmtInt(d.distinct_users)],
      ["% of View Item Sessions", `${fmtDec(d.pct_of_view_item, 2)}%`],
      ...(d.is_anomaly ? [["Signal", "Potential tracking/instrumentation anomaly"]] : []),
    ],
  });

  renderGroupedHorizontalBarChart(compHost, stages, {
    labelKey: "event_name",
    seriesA: { key: "events", label: "Event Volume", color: "#C49A5A" },
    seriesB: { key: "ga4_sessions", label: "Unique Session Presence", color: "#10B981" },
    selectedKey: selStage,
    anomalyKey: "add_to_cart",
    onSelect: actions.toggleStage,
    height: 276,
    ariaLabel: "Event Volume vs Unique Session Presence",
    tooltipBuilder: (d) => [
      ["Event Volume", fmtInt(d.events)],
      ["Unique Session Presence", fmtInt(d.ga4_sessions)],
      ["Events / Present Session", fmtDec(d.ga4_sessions ? d.events / d.ga4_sessions : 0)],
      ["Distinct Users", fmtInt(d.distinct_users)],
    ],
  });
}
