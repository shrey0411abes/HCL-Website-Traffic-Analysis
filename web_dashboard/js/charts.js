// Zero-dependency responsive SVG chart components with linear rendering,
// hover crosshairs, accessible keyboard selection, and floating tooltips.

const SVG_NS = "http://www.w3.org/2000/svg";
const activeObservers = [];

export function cleanupChartObservers() {
  while (activeObservers.length > 0) {
    const obs = activeObservers.pop();
    obs.disconnect();
  }
}

export function fmtInt(n) {
  return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export function fmtDec(n, digits = 2) {
  return Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function el(tag, attrs = {}, textContent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (textContent !== null) node.textContent = textContent;
  return node;
}

function niceMax(val) {
  if (!val || val <= 0) return 10;
  const exp = Math.pow(10, Math.floor(Math.log10(val)));
  const frac = val / exp;
  let nice = 10;
  if (frac <= 1.1) nice = 1.2;
  else if (frac <= 1.5) nice = 1.6;
  else if (frac <= 2) nice = 2.2;
  else if (frac <= 3) nice = 3.2;
  else if (frac <= 5) nice = 5.5;
  else if (frac <= 7.5) nice = 8;
  return nice * exp;
}

function fmtCompactAxis(v) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(v));
}

function fmtShortDate(iso) {
  const [y, m, d] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${Number(d)} ${months[Number(m) - 1]}`;
}

function fmtFullDate(iso) {
  const [y, m, d] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[Number(m) - 1]} ${y}`;
}

const tooltipEl = () => document.getElementById("chart-tooltip");

export function showTooltip(clientX, clientY, title, rows) {
  const tip = tooltipEl();
  if (!tip) return;
  tip.innerHTML = "";
  const t = document.createElement("div");
  t.className = "tooltip-title";
  t.textContent = title;
  tip.appendChild(t);

  for (const [k, v] of rows) {
    const row = document.createElement("div");
    row.className = "tooltip-row";
    const kEl = document.createElement("span");
    kEl.className = "tooltip-key";
    kEl.textContent = k;
    const vEl = document.createElement("span");
    vEl.className = "tooltip-val";
    vEl.textContent = v;
    row.append(kEl, vEl);
    tip.appendChild(row);
  }

  tip.hidden = false;
  const pad = 14;
  const rect = tip.getBoundingClientRect();
  let left = clientX + pad;
  let top = clientY + pad;
  if (left + rect.width > window.innerWidth - 12) {
    left = Math.max(12, clientX - rect.width - pad);
  }
  if (top + rect.height > window.innerHeight - 12) {
    top = Math.max(12, clientY - rect.height - pad);
  }
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

export function hideTooltip() {
  const tip = tooltipEl();
  if (tip) tip.hidden = true;
}

function attachResponsive(host, drawFn) {
  const run = () => {
    const w = host.clientWidth;
    if (w > 40) drawFn(w);
  };
  run();
  const obs = new ResizeObserver(() => run());
  obs.observe(host);
  activeObservers.push(obs);
}

/* ----------------------------------------------------------
   1. Linear Area + Line Chart (Page 1: Daily Page Views)
---------------------------------------------------------- */
export function renderAreaLineChart(host, rows, options) {
  const { valueKey, stroke = "#1F3D2B", height = 262, tooltipBuilder } = options;

  attachResponsive(host, (width) => {
    host.innerHTML = "";
    if (!rows.length) {
      host.innerHTML = `<div class="empty-chart-notice">No rows in selected date range.</div>`;
      return;
    }

    const margin = { top: 18, right: 20, bottom: 34, left: 52 };
    const cw = Math.max(120, width - margin.left - margin.right);
    const ch = height - margin.top - margin.bottom;
    const yMax = niceMax(Math.max(...rows.map((r) => r[valueKey])));

    const svg = el("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": options.ariaLabel || "Time series chart" });
    const defs = el("defs");
    const grad = el("linearGradient", { id: "areaForestGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": stroke, "stop-opacity": "0.22" }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": stroke, "stop-opacity": "0.02" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    const g = el("g", { transform: `translate(${margin.left},${margin.top})` });

    // Horizontal dotted gridlines
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (yMax / ticks) * i;
      const y = ch - (val / yMax) * ch;
      g.appendChild(el("line", { x1: 0, x2: cw, y1: y, y2: y, stroke: "#EAE4D8", "stroke-dasharray": "3 3" }));
      g.appendChild(el("text", { x: -8, y: y + 4, "text-anchor": "end", fill: "#526058", "font-size": "11" }, fmtCompactAxis(val)));
    }

    const xFor = (idx) => (rows.length === 1 ? cw / 2 : (idx / (rows.length - 1)) * cw);
    const yFor = (val) => ch - (val / yMax) * ch;

    const linePoints = rows.map((r, i) => `${xFor(i).toFixed(1)},${yFor(r[valueKey]).toFixed(1)}`);
    const areaPathD = `M ${xFor(0).toFixed(1)},${ch} L ${linePoints.join(" L ")} L ${xFor(rows.length - 1).toFixed(1)},${ch} Z`;
    const linePathD = `M ${linePoints.join(" L ")}`;

    g.appendChild(el("path", { d: areaPathD, fill: "url(#areaForestGrad)" }));
    g.appendChild(el("path", { d: linePathD, fill: "none", stroke, "stroke-width": "2.4", "stroke-linejoin": "round" }));

    // X-axis date ticks
    const step = Math.max(1, Math.ceil(rows.length / 7));
    for (let i = 0; i < rows.length; i += step) {
      g.appendChild(el("text", { x: xFor(i), y: ch + 20, "text-anchor": "middle", fill: "#526058", "font-size": "11" }, fmtShortDate(rows[i].date)));
    }
    if ((rows.length - 1) % step !== 0 && rows.length > 1) {
      g.appendChild(el("text", { x: xFor(rows.length - 1), y: ch + 20, "text-anchor": "end", fill: "#526058", "font-size": "11" }, fmtShortDate(rows[rows.length - 1].date)));
    }

    // Hover crosshair + focus dot
    const crosshair = el("line", { x1: 0, x2: 0, y1: 0, y2: ch, stroke: "#8B5CF6", "stroke-width": "1.2", "stroke-dasharray": "3 3", visibility: "hidden" });
    const dot = el("circle", { r: 4.5, fill: "#8B5CF6", stroke: "#FFFFFF", "stroke-width": "2", visibility: "hidden" });
    g.append(crosshair, dot);

    const hit = el("rect", { x: 0, y: 0, width: cw, height: ch, fill: "transparent", style: "cursor: crosshair;" });
    hit.addEventListener("mousemove", (ev) => {
      const rect = hit.getBoundingClientRect();
      const relX = Math.max(0, Math.min(cw, ev.clientX - rect.left));
      const idx = rows.length === 1 ? 0 : Math.round((relX / cw) * (rows.length - 1));
      const r = rows[idx];
      const cx = xFor(idx);
      const cy = yFor(r[valueKey]);
      crosshair.setAttribute("x1", cx);
      crosshair.setAttribute("x2", cx);
      crosshair.setAttribute("visibility", "visible");
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", cy);
      dot.setAttribute("visibility", "visible");
      showTooltip(ev.clientX, ev.clientY, fmtFullDate(r.date), tooltipBuilder(r));
    });
    hit.addEventListener("mouseleave", () => {
      crosshair.setAttribute("visibility", "hidden");
      dot.setAttribute("visibility", "hidden");
      hideTooltip();
    });

    g.appendChild(hit);
    svg.appendChild(g);
    host.appendChild(svg);
  });
}

/* ----------------------------------------------------------
   2. Multi-Series Linear Line Chart (Users vs Sessions)
---------------------------------------------------------- */
export function renderMultiLineChart(host, rows, options) {
  const { series, height = 262, tooltipBuilder } = options;

  attachResponsive(host, (width) => {
    host.innerHTML = "";
    if (!rows.length) {
      host.innerHTML = `<div class="empty-chart-notice">No rows in selected date range.</div>`;
      return;
    }

    const margin = { top: 18, right: 18, bottom: 34, left: 48 };
    const cw = Math.max(120, width - margin.left - margin.right);
    const ch = height - margin.top - margin.bottom;
    const maxVal = Math.max(...rows.flatMap((r) => series.map((s) => r[s.key])));
    const yMax = niceMax(maxVal);

    const svg = el("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": options.ariaLabel || "Multi-series line chart" });
    const g = el("g", { transform: `translate(${margin.left},${margin.top})` });

    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (yMax / ticks) * i;
      const y = ch - (val / yMax) * ch;
      g.appendChild(el("line", { x1: 0, x2: cw, y1: y, y2: y, stroke: "#EAE4D8", "stroke-dasharray": "3 3" }));
      g.appendChild(el("text", { x: -8, y: y + 4, "text-anchor": "end", fill: "#526058", "font-size": "11" }, fmtCompactAxis(val)));
    }

    const xFor = (idx) => (rows.length === 1 ? cw / 2 : (idx / (rows.length - 1)) * cw);
    const yFor = (val) => ch - (val / yMax) * ch;

    for (const s of series) {
      const pts = rows.map((r, i) => `${xFor(i).toFixed(1)},${yFor(r[s.key]).toFixed(1)}`);
      g.appendChild(el("path", { d: `M ${pts.join(" L ")}`, fill: "none", stroke: s.color, "stroke-width": "2.2", "stroke-linejoin": "round" }));
    }

    const step = Math.max(1, Math.ceil(rows.length / 5));
    for (let i = 0; i < rows.length; i += step) {
      g.appendChild(el("text", { x: xFor(i), y: ch + 20, "text-anchor": "middle", fill: "#526058", "font-size": "11" }, fmtShortDate(rows[i].date)));
    }

    const crosshair = el("line", { x1: 0, x2: 0, y1: 0, y2: ch, stroke: "#526058", "stroke-width": "1", "stroke-dasharray": "3 3", visibility: "hidden" });
    const dots = series.map((s) => el("circle", { r: 4, fill: s.color, stroke: "#FFFFFF", "stroke-width": "1.8", visibility: "hidden" }));
    g.append(crosshair, ...dots);

    const hit = el("rect", { x: 0, y: 0, width: cw, height: ch, fill: "transparent", style: "cursor: crosshair;" });
    hit.addEventListener("mousemove", (ev) => {
      const rect = hit.getBoundingClientRect();
      const relX = Math.max(0, Math.min(cw, ev.clientX - rect.left));
      const idx = rows.length === 1 ? 0 : Math.round((relX / cw) * (rows.length - 1));
      const r = rows[idx];
      const cx = xFor(idx);
      crosshair.setAttribute("x1", cx);
      crosshair.setAttribute("x2", cx);
      crosshair.setAttribute("visibility", "visible");
      series.forEach((s, si) => {
        dots[si].setAttribute("cx", cx);
        dots[si].setAttribute("cy", yFor(r[s.key]));
        dots[si].setAttribute("visibility", "visible");
      });
      showTooltip(ev.clientX, ev.clientY, fmtFullDate(r.date), tooltipBuilder(r));
    });
    hit.addEventListener("mouseleave", () => {
      crosshair.setAttribute("visibility", "hidden");
      dots.forEach((d) => d.setAttribute("visibility", "hidden"));
      hideTooltip();
    });

    g.appendChild(hit);
    svg.appendChild(g);
    host.appendChild(svg);
  });
}

/* ----------------------------------------------------------
   3. Column Chart with Spike Highlighting (Daily Events)
---------------------------------------------------------- */
export function renderColumnChart(host, rows, options) {
  const { valueKey, spikeThreshold = 75000, height = 256, tooltipBuilder } = options;

  attachResponsive(host, (width) => {
    host.innerHTML = "";
    if (!rows.length) {
      host.innerHTML = `<div class="empty-chart-notice">No rows in selected date range.</div>`;
      return;
    }

    const margin = { top: 16, right: 16, bottom: 34, left: 50 };
    const cw = Math.max(120, width - margin.left - margin.right);
    const ch = height - margin.top - margin.bottom;
    const yMax = niceMax(Math.max(...rows.map((r) => r[valueKey])));

    const svg = el("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": options.ariaLabel || "Daily column chart" });
    const g = el("g", { transform: `translate(${margin.left},${margin.top})` });

    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (yMax / ticks) * i;
      const y = ch - (val / yMax) * ch;
      g.appendChild(el("line", { x1: 0, x2: cw, y1: y, y2: y, stroke: "#EAE4D8", "stroke-dasharray": "3 3" }));
      g.appendChild(el("text", { x: -8, y: y + 4, "text-anchor": "end", fill: "#526058", "font-size": "11" }, fmtCompactAxis(val)));
    }

    // Threshold reference line if visible inside domain
    if (spikeThreshold <= yMax) {
      const ty = ch - (spikeThreshold / yMax) * ch;
      g.appendChild(el("line", { x1: 0, x2: cw, y1: ty, y2: ty, stroke: "#8B5CF6", "stroke-width": "1", "stroke-dasharray": "4 4", "stroke-opacity": "0.6" }));
    }

    const slot = cw / rows.length;
    const barW = Math.max(2, Math.min(26, slot * 0.72));

    rows.forEach((r, i) => {
      const val = r[valueKey];
      const bh = (val / yMax) * ch;
      const x = i * slot + (slot - barW) / 2;
      const y = ch - bh;
      const isSpike = val >= spikeThreshold;
      const rect = el("rect", {
        x,
        y,
        width: barW,
        height: Math.max(1, bh),
        rx: 2,
        fill: isSpike ? "#8B5CF6" : "#1F3D2B",
        style: "cursor: pointer; transition: opacity 0.12s ease;",
      });
      rect.addEventListener("mousemove", (ev) => {
        rect.setAttribute("opacity", "0.82");
        showTooltip(ev.clientX, ev.clientY, fmtFullDate(r.date) + (isSpike ? " (Peak Surge)" : ""), tooltipBuilder(r, isSpike));
      });
      rect.addEventListener("mouseleave", () => {
        rect.setAttribute("opacity", "1");
        hideTooltip();
      });
      g.appendChild(rect);
    });

    const step = Math.max(1, Math.ceil(rows.length / 6));
    for (let i = 0; i < rows.length; i += step) {
      const tx = i * slot + slot / 2;
      g.appendChild(el("text", { x: tx, y: ch + 20, "text-anchor": "middle", fill: "#526058", "font-size": "11" }, fmtShortDate(rows[i].date)));
    }

    svg.appendChild(g);
    host.appendChild(svg);
  });
}

/* ----------------------------------------------------------
   4. Horizontal Bar Chart (Interactive Selection + Anomaly)
---------------------------------------------------------- */
export function renderHorizontalBarChart(host, items, options) {
  const {
    labelKey,
    valueKey,
    selectedKey = null,
    anomalyKey = null,
    barColor = "#1F3D2B",
    selectedColor = "#8B5CF6",
    onSelect = null,
    tooltipBuilder,
    labelMaxChars = 34,
    valueFormatter = fmtInt,
    rowHeight = 26,
    minHeight = 264,
  } = options;

  attachResponsive(host, (width) => {
    host.innerHTML = "";
    if (!items.length) {
      host.innerHTML = `<div class="empty-chart-notice">No matching items for the current filter.</div>`;
      return;
    }

    const labelWidth = Math.min(250, Math.max(145, Math.round(width * 0.34)));
    const margin = { top: 8, right: 64, bottom: 18, left: labelWidth };
    const height = Math.max(minHeight, items.length * rowHeight + margin.top + margin.bottom);
    const cw = Math.max(100, width - margin.left - margin.right);
    const ch = height - margin.top - margin.bottom;
    const maxVal = Math.max(1, ...items.map((d) => d[valueKey]));

    const svg = el("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": options.ariaLabel || "Horizontal bar chart" });
    const g = el("g", { transform: `translate(${margin.left},${margin.top})` });

    const stepH = ch / items.length;
    const barH = Math.min(20, Math.max(12, stepH * 0.66));

    items.forEach((d, idx) => {
      const key = String(d[labelKey]);
      const val = Number(d[valueKey] || 0);
      const isSelected = selectedKey !== null && selectedKey === key;
      const isMuted = selectedKey !== null && selectedKey !== key;
      const isAnomaly = anomalyKey !== null && key === anomalyKey;

      const y = idx * stepH + (stepH - barH) / 2;
      const bw = Math.max(val > 0 ? 4 : 0, (val / maxVal) * cw);
      const fill = isAnomaly || isSelected ? selectedColor : barColor;

      const displayLabel = key.length > labelMaxChars ? `${key.slice(0, labelMaxChars - 1)}…` : key;

      const rowGroup = el("g", {
        tabindex: onSelect ? "0" : "-1",
        role: onSelect ? "button" : "listitem",
        "aria-pressed": onSelect ? String(isSelected) : undefined,
        style: onSelect ? "cursor: pointer;" : "cursor: default;",
        opacity: isMuted ? "0.34" : "1",
      });

      // Invisible full-row hover/click target
      rowGroup.appendChild(el("rect", { x: -margin.left, y: idx * stepH, width: width, height: stepH, fill: "transparent" }));

      rowGroup.appendChild(
        el("text", {
          x: -10,
          y: y + barH / 2 + 4,
          "text-anchor": "end",
          fill: isSelected ? "#1F3D2B" : isAnomaly ? "#6D4AFF" : "#16241B",
          "font-size": "11.5",
          "font-weight": isSelected || isAnomaly ? "700" : "500",
        }, displayLabel)
      );

      const barRect = el("rect", {
        x: 0,
        y,
        width: bw,
        height: barH,
        rx: 3,
        fill,
        stroke: isSelected ? "#16241B" : isAnomaly ? "#6D4AFF" : "none",
        "stroke-width": isSelected ? "1.5" : isAnomaly ? "1" : "0",
      });
      rowGroup.appendChild(barRect);

      rowGroup.appendChild(
        el("text", {
          x: bw + 8,
          y: y + barH / 2 + 4,
          fill: isAnomaly ? "#6D4AFF" : "#16241B",
          "font-size": "11.5",
          "font-weight": "700",
        }, valueFormatter(val) + (isAnomaly ? " (Anomaly)" : ""))
      );

      rowGroup.addEventListener("mousemove", (ev) => {
        showTooltip(ev.clientX, ev.clientY, key, tooltipBuilder(d));
      });
      rowGroup.addEventListener("mouseleave", hideTooltip);

      if (onSelect) {
        rowGroup.addEventListener("click", () => {
          hideTooltip();
          onSelect(key);
        });
        rowGroup.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            onSelect(key);
          }
        });
      }

      g.appendChild(rowGroup);
    });

    svg.appendChild(g);
    host.appendChild(svg);
  });
}

/* ----------------------------------------------------------
   5. Grouped Horizontal Bar Chart (Volume vs Session Presence)
---------------------------------------------------------- */
export function renderGroupedHorizontalBarChart(host, items, options) {
  const {
    labelKey,
    seriesA,
    seriesB,
    selectedKey = null,
    anomalyKey = null,
    onSelect = null,
    tooltipBuilder,
    height = 280,
  } = options;

  attachResponsive(host, (width) => {
    host.innerHTML = "";
    const labelWidth = Math.min(185, Math.max(125, Math.round(width * 0.28)));
    const margin = { top: 8, right: 60, bottom: 20, left: labelWidth };
    const cw = Math.max(100, width - margin.left - margin.right);
    const ch = height - margin.top - margin.bottom;
    const maxVal = Math.max(1, ...items.flatMap((d) => [d[seriesA.key], d[seriesB.key]]));

    const svg = el("svg", { width, height, viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": options.ariaLabel || "Grouped horizontal comparison" });
    const g = el("g", { transform: `translate(${margin.left},${margin.top})` });

    const groupH = ch / items.length;
    const barH = Math.min(13, Math.max(9, (groupH - 12) / 2));

    items.forEach((d, idx) => {
      const key = String(d[labelKey]);
      const isSelected = selectedKey !== null && selectedKey === key;
      const isMuted = selectedKey !== null && selectedKey !== key;
      const isAnomaly = anomalyKey !== null && key === anomalyKey;

      const gy = idx * groupH;
      const yA = gy + (groupH - barH * 2 - 4) / 2;
      const yB = yA + barH + 4;

      const wA = Math.max(d[seriesA.key] > 0 ? 4 : 0, (d[seriesA.key] / maxVal) * cw);
      const wB = Math.max(d[seriesB.key] > 0 ? 4 : 0, (d[seriesB.key] / maxVal) * cw);

      const rowGroup = el("g", {
        tabindex: onSelect ? "0" : "-1",
        role: onSelect ? "button" : "listitem",
        style: onSelect ? "cursor: pointer;" : "cursor: default;",
        opacity: isMuted ? "0.34" : "1",
      });

      rowGroup.appendChild(el("rect", { x: -margin.left, y: gy, width, height: groupH, fill: "transparent" }));

      rowGroup.appendChild(
        el("text", {
          x: -10,
          y: gy + groupH / 2 + 4,
          "text-anchor": "end",
          fill: isAnomaly ? "#6D4AFF" : isSelected ? "#1F3D2B" : "#16241B",
          "font-size": "11.5",
          "font-weight": isSelected || isAnomaly ? "700" : "600",
        }, key)
      );

      // Series A (Event Volume)
      rowGroup.appendChild(el("rect", { x: 0, y: yA, width: wA, height: barH, rx: 2, fill: seriesA.color }));
      rowGroup.appendChild(el("text", { x: wA + 6, y: yA + barH - 2, fill: "#526058", "font-size": "10.5", "font-weight": "600" }, fmtInt(d[seriesA.key])));

      // Series B (Unique Session Presence)
      rowGroup.appendChild(el("rect", { x: 0, y: yB, width: wB, height: barH, rx: 2, fill: isAnomaly ? "#8B5CF6" : seriesB.color }));
      rowGroup.appendChild(el("text", { x: wB + 6, y: yB + barH - 2, fill: isAnomaly ? "#6D4AFF" : "#1F3D2B", "font-size": "10.5", "font-weight": "700" }, fmtInt(d[seriesB.key])));

      rowGroup.addEventListener("mousemove", (ev) => {
        showTooltip(ev.clientX, ev.clientY, key, tooltipBuilder(d));
      });
      rowGroup.addEventListener("mouseleave", hideTooltip);

      if (onSelect) {
        rowGroup.addEventListener("click", () => {
          hideTooltip();
          onSelect(key);
        });
        rowGroup.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            onSelect(key);
          }
        });
      }

      g.appendChild(rowGroup);
    });

    svg.appendChild(g);
    host.appendChild(svg);
  });
}
