import { cleanupChartObservers, hideTooltip } from "./charts.js";
import { renderBehaviourView, renderConversionView, renderTrafficView } from "./views.js";

const DEFAULT_START = "2020-11-01";
const DEFAULT_END = "2021-01-31";

const state = {
  page: "traffic", // "traffic" | "behaviour" | "conversion"
  startDate: DEFAULT_START,
  endDate: DEFAULT_END,
  selectedMonth: null,
  selectedEvent: null,
  selectedLocation: null,
  selectedStage: null,
  data: null,
};

const els = {
  subtitle: document.getElementById("page-subtitle"),
  scopeBox: document.getElementById("scope-indicator"),
  scopeVal: document.getElementById("scope-value"),
  dateGroup: document.getElementById("date-filter-group"),
  startInput: document.getElementById("start-date"),
  endInput: document.getElementById("end-date"),
  daysPill: document.getElementById("days-count-text"),
  chips: document.getElementById("active-chips"),
  resetBtn: document.getElementById("reset-filters-btn"),
  loading: document.getElementById("loading-state"),
  viewHost: document.getElementById("view-container"),
  navTabs: Array.from(document.querySelectorAll(".nav-tab")),
};

function hasActiveFilters() {
  return (
    state.startDate !== DEFAULT_START ||
    state.endDate !== DEFAULT_END ||
    state.selectedMonth !== null ||
    state.selectedEvent !== null ||
    state.selectedLocation !== null ||
    state.selectedStage !== null
  );
}

function getFilteredDailyCount() {
  if (!state.data) return 92;
  return state.data.daily_traffic.filter((r) => {
    const inDates = r.date >= state.startDate && r.date <= state.endDate;
    const inMonth = !state.selectedMonth || r.monthKey === state.selectedMonth;
    return inDates && inMonth;
  }).length;
}

function updateHeaderAndFilters() {
  // Navigation active state
  for (const btn of els.navTabs) {
    const active = btn.dataset.page === state.page;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-current", active ? "page" : "false");
  }

  // Page subtitle & scope indicator
  els.scopeBox.classList.remove("is-sample", "is-anomaly");
  if (state.page === "traffic") {
    const dCount = getFilteredDailyCount();
    els.subtitle.textContent = `What happened? · 92-Day Daily Aggregate Scope (${state.startDate} to ${state.endDate})`;
    els.scopeVal.textContent = `92-Day Daily Dataset (${dCount} Days Active)`;
    els.dateGroup.classList.remove("is-disabled");
    els.startInput.disabled = false;
    els.endInput.disabled = false;
    els.daysPill.textContent = `${dCount} Days`;
  } else if (state.page === "behaviour") {
    els.subtitle.textContent = "How did users interact? · 1-Day Event-Level Sample Only (01 Nov 2020)";
    els.scopeVal.textContent = "1-Day Event Sample (01 Nov 2020)";
    els.scopeBox.classList.add("is-sample");
    els.dateGroup.classList.add("is-disabled");
    els.startInput.disabled = true;
    els.endInput.disabled = true;
    els.daysPill.textContent = "1 Day (01 Nov 2020 Only)";
  } else {
    els.subtitle.textContent = "What conversion signals & anomalies exist? · Event-Presence Analysis (01 Nov 2020)";
    els.scopeVal.textContent = "1-Day Sample · Event-Presence Only";
    els.scopeBox.classList.add("is-anomaly");
    els.dateGroup.classList.add("is-disabled");
    els.startInput.disabled = true;
    els.endInput.disabled = true;
    els.daysPill.textContent = "1 Day (01 Nov 2020 Only)";
  }

  // Active filter chips
  els.chips.innerHTML = "";
  const addChip = (label, onRemove) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-chip";
    btn.textContent = `${label} ×`;
    btn.title = `Clear ${label}`;
    btn.addEventListener("click", onRemove);
    els.chips.appendChild(btn);
  };

  if (state.page === "traffic") {
    if (state.startDate !== DEFAULT_START || state.endDate !== DEFAULT_END) {
      addChip(`Range: ${state.startDate} → ${state.endDate}`, () => {
        state.startDate = DEFAULT_START;
        state.endDate = DEFAULT_END;
        els.startInput.value = DEFAULT_START;
        els.endInput.value = DEFAULT_END;
        render();
      });
    }
    if (state.selectedMonth) {
      addChip(`Month: ${state.selectedMonth}`, () => {
        state.selectedMonth = null;
        render();
      });
    }
  } else if (state.page === "behaviour") {
    if (state.selectedEvent) {
      addChip(`Event: ${state.selectedEvent}`, () => {
        state.selectedEvent = null;
        render();
      });
    }
    if (state.selectedLocation) {
      const shortUrl = state.selectedLocation.length > 34 ? `${state.selectedLocation.slice(0, 33)}…` : state.selectedLocation;
      addChip(`URL: ${shortUrl}`, () => {
        state.selectedLocation = null;
        render();
      });
    }
  } else if (state.page === "conversion" && state.selectedStage) {
    addChip(`Stage: ${state.selectedStage}`, () => {
      state.selectedStage = null;
      render();
    });
  }

  els.resetBtn.disabled = !hasActiveFilters();
}

const actions = {
  toggleMonth(monthKey) {
    state.selectedMonth = state.selectedMonth === monthKey ? null : monthKey;
    render();
  },
  toggleEvent(eventName) {
    state.selectedLocation = null;
    state.selectedEvent = state.selectedEvent === eventName ? null : eventName;
    render();
  },
  toggleLocation(url) {
    state.selectedEvent = null;
    state.selectedLocation = state.selectedLocation === url ? null : url;
    render();
  },
  toggleStage(eventName) {
    state.selectedStage = state.selectedStage === eventName ? null : eventName;
    render();
  },
};

function render(animateEntrance = false) {
  if (!state.data) return;
  hideTooltip();
  cleanupChartObservers();
  updateHeaderAndFilters();

  els.viewHost.classList.remove("is-view-entering");
  els.viewHost.innerHTML = "";
  if (state.page === "traffic") {
    renderTrafficView(els.viewHost, state.data, state, actions);
  } else if (state.page === "behaviour") {
    renderBehaviourView(els.viewHost, state.data, state, actions);
  } else {
    renderConversionView(els.viewHost, state.data, state, actions);
  }

  if (animateEntrance) {
    void els.viewHost.offsetWidth;
    els.viewHost.classList.add("is-view-entering");
  }
}

function wireEvents() {
  for (const btn of els.navTabs) {
    btn.addEventListener("click", () => {
      const target = btn.dataset.page;
      if (target && target !== state.page) {
        state.page = target;
        render(true);
      }
    });
  }

  els.startInput.addEventListener("change", () => {
    const val = els.startInput.value || DEFAULT_START;
    state.startDate = val < DEFAULT_START ? DEFAULT_START : val > state.endDate ? state.endDate : val;
    els.startInput.value = state.startDate;
    render();
  });

  els.endInput.addEventListener("change", () => {
    const val = els.endInput.value || DEFAULT_END;
    state.endDate = val > DEFAULT_END ? DEFAULT_END : val < state.startDate ? state.startDate : val;
    els.endInput.value = state.endDate;
    render();
  });

  els.resetBtn.addEventListener("click", () => {
    state.startDate = DEFAULT_START;
    state.endDate = DEFAULT_END;
    state.selectedMonth = null;
    state.selectedEvent = null;
    state.selectedLocation = null;
    state.selectedStage = null;
    els.startInput.value = DEFAULT_START;
    els.endInput.value = DEFAULT_END;
    render();
  });
}

async function init() {
  wireEvents();
  try {
    const resp = await fetch("./data/dashboard_data.json");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    state.data = await resp.json();
    els.loading.hidden = true;
    els.viewHost.hidden = false;
    render(true);
  } catch (err) {
    els.loading.textContent = `Failed to load dashboard data (${err.message}). Run: python web_dashboard/serve.py`;
  }
}

init();
