"""
Generate validated dashboard JSON for the web dashboard by reusing the
existing Python cleaning and sessionisation logic against data/*.csv.
Does not modify any source CSVs, Python pipeline scripts, or Power BI files.
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
from pathlib import Path

import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
PYTHON_DIR = ROOT_DIR / "python"
DATA_DIR = ROOT_DIR / "data"
OUT_PATH = Path(__file__).resolve().parent / "data" / "dashboard_data.json"

if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import data_cleaning  # noqa: E402
import sessionisation  # noqa: E402


CONVERSION_STAGES = [
    ("view_item", "1. View Item"),
    ("add_to_cart", "2. Add to Cart"),
    ("begin_checkout", "3. Begin Checkout"),
    ("add_shipping_info", "4. Add Shipping Info"),
    ("add_payment_info", "5. Add Payment Info"),
    ("purchase", "6. Purchase"),
]


def _session_breakdown(df_slice: pd.DataFrame, full_session_pv: pd.Series) -> dict:
    """Compute session counts and single/multi/zero-page breakdown for an event slice."""
    if df_slice.empty:
        return {
            "events": 0,
            "distinct_users": 0,
            "ga4_sessions": 0,
            "page_views": 0,
            "single_page_sessions": 0,
            "multi_page_sessions": 0,
            "zero_page_sessions": 0,
            "single_page_session_rate": 0.0,
            "engagement_minutes": 0.0,
            "recorded_engagement_events": 0,
            "avg_engagement_sec_recorded": 0.0,
            "avg_engagement_sec_per_session": 0.0,
        }

    session_keys = df_slice["ga4_session_key"].unique()
    pv_for_sessions = full_session_pv.reindex(session_keys, fill_value=0)
    ga4_sessions = int(len(session_keys))
    single_pv = int((pv_for_sessions == 1).sum())
    multi_pv = int((pv_for_sessions > 1).sum())
    zero_pv = int((pv_for_sessions == 0).sum())

    eng_series = df_slice["engagement_time_msec"].dropna()
    eng_min = round(float(eng_series.sum()) / 60000.0, 2)
    avg_sec_rec = round(float(eng_series.mean()) / 1000.0, 2) if len(eng_series) > 0 else 0.0
    avg_sec_sess = round((float(eng_series.sum()) / 1000.0) / ga4_sessions, 2) if ga4_sessions > 0 else 0.0

    return {
        "events": int(len(df_slice)),
        "distinct_users": int(df_slice["user_pseudo_id"].nunique()),
        "ga4_sessions": ga4_sessions,
        "page_views": int((df_slice["event_name"] == "page_view").sum()),
        "single_page_sessions": single_pv,
        "multi_page_sessions": multi_pv,
        "zero_page_sessions": zero_pv,
        "single_page_session_rate": round(100.0 * single_pv / ga4_sessions, 2) if ga4_sessions > 0 else 0.0,
        "engagement_minutes": eng_min,
        "recorded_engagement_events": int(len(eng_series)),
        "avg_engagement_sec_recorded": avg_sec_rec,
        "avg_engagement_sec_per_session": avg_sec_sess,
    }


def build_dashboard_data() -> dict:
    daily_csv = DATA_DIR / "daily_website_traffic.csv"
    event_csv = DATA_DIR / "event_level_sample.csv"

    with tempfile.TemporaryDirectory() as tmpdir:
        cleaned_daily_path = os.path.join(tmpdir, "cleaned_daily.csv")
        sessionised_path = os.path.join(tmpdir, "sessionised.csv")
        df_daily = data_cleaning.clean_daily_traffic(str(daily_csv), cleaned_daily_path)
        df_ev = sessionisation.sessionise_events(str(event_csv), sessionised_path)

    # Daily records (92 days)
    df_daily["traffic_date_str"] = df_daily["traffic_date"].dt.strftime("%Y-%m-%d")
    df_daily["month_key"] = df_daily["traffic_date"].dt.strftime("%Y-%m")
    df_daily["month_label"] = df_daily["traffic_date"].dt.strftime("%B %Y")

    daily_records = [
        {
            "date": row["traffic_date_str"],
            "monthKey": row["month_key"],
            "monthLabel": row["month_label"],
            "total_events": int(row["total_events"]),
            "page_views": int(row["page_views"]),
            "unique_users": int(row["unique_users"]),
            "unique_sessions": int(row["unique_sessions"]),
        }
        for _, row in df_daily.iterrows()
    ]

    # Full-session page_view counts on GA4 session key (user_pseudo_id + ga_session_id)
    full_session_pv = (
        df_ev.assign(is_pv=(df_ev["event_name"] == "page_view").astype(int))
        .groupby("ga4_session_key")["is_pv"]
        .sum()
    )

    reconstructed_sessions = int(df_ev["reconstructed_session_key"].nunique())
    rec_session_pv = (
        df_ev.assign(is_pv=(df_ev["event_name"] == "page_view").astype(int))
        .groupby("reconstructed_session_key")["is_pv"]
        .sum()
    )

    sample_overall = _session_breakdown(df_ev, full_session_pv)
    sample_overall["sample_date"] = "2020-11-01"
    sample_overall["reconstructed_sessions"] = reconstructed_sessions
    sample_overall["reconstructed_single_page_sessions"] = int((rec_session_pv == 1).sum())
    sample_overall["reconstructed_single_page_rate"] = round(
        100.0 * int((rec_session_pv == 1).sum()) / reconstructed_sessions, 2
    )
    sample_overall["distinct_page_locations"] = int(df_ev["page_location"].nunique())

    # Event distribution & per-event cross-filter slices
    event_types = []
    per_event_slices = {}
    for ev_name, grp in df_ev.groupby("event_name"):
        stats = _session_breakdown(grp, full_session_pv)
        stats["event_name"] = str(ev_name)
        event_types.append(stats)

        # Top 10 page locations for this specific event
        loc_rows = []
        for url, lgrp in grp.groupby("page_location"):
            loc_rows.append(
                {
                    "page_location": str(url),
                    "events": int(len(lgrp)),
                    "page_views": int((lgrp["event_name"] == "page_view").sum()),
                    "distinct_users": int(lgrp["user_pseudo_id"].nunique()),
                    "ga4_sessions": int(lgrp["ga4_session_key"].nunique()),
                }
            )
        loc_rows.sort(key=lambda r: (-r["events"], -r["ga4_sessions"], r["page_location"]))
        per_event_slices[str(ev_name)] = {
            "summary": stats,
            "top_locations": loc_rows[:10],
        }

    event_types.sort(key=lambda r: (-r["events"], r["event_name"]))

    # Top 10 page locations overall by page_views (KEEPFILTERS(event_name = "page_view"))
    pv_df = df_ev[df_ev["event_name"] == "page_view"]
    top_pages_pv = []
    # Also compute total events & engagement on those page locations for cross-filtering
    all_loc_groups = {str(u): g for u, g in df_ev.groupby("page_location")}
    pv_counts_by_url = pv_df.groupby("page_location").size().sort_values(ascending=False)

    per_location_slices = {}
    for url in pv_counts_by_url.head(10).index:
        url_str = str(url)
        full_loc_df = all_loc_groups[url_str]
        pv_loc_df = pv_df[pv_df["page_location"] == url_str]
        top_pages_pv.append(
            {
                "page_location": url_str,
                "page_views": int(len(pv_loc_df)),
                "total_events": int(len(full_loc_df)),
                "distinct_users": int(pv_loc_df["user_pseudo_id"].nunique()),
                "ga4_sessions": int(pv_loc_df["ga4_session_key"].nunique()),
                "all_distinct_users": int(full_loc_df["user_pseudo_id"].nunique()),
                "all_ga4_sessions": int(full_loc_df["ga4_session_key"].nunique()),
            }
        )
        # Precompute per-location event distribution for clicking a URL bar
        ev_breakdown = []
        for ev_name, egrp in full_loc_df.groupby("event_name"):
            ev_breakdown.append(_session_breakdown(egrp, full_session_pv) | {"event_name": str(ev_name)})
        ev_breakdown.sort(key=lambda r: (-r["events"], r["event_name"]))
        per_location_slices[url_str] = {
            "summary": _session_breakdown(full_loc_df, full_session_pv),
            "event_types": ev_breakdown,
        }

    # Conversion Event-Presence stages (matching 05_conversion_funnel.sql & vw_conversion_funnel)
    conversion_stages = []
    view_item_sessions = 0
    for order_idx, (ev_name, stage_label) in enumerate(CONVERSION_STAGES, start=1):
        grp = df_ev[df_ev["event_name"] == ev_name]
        stats = _session_breakdown(grp, full_session_pv)
        if ev_name == "view_item":
            view_item_sessions = stats["ga4_sessions"]
        pct_of_view = round(100.0 * stats["ga4_sessions"] / view_item_sessions, 2) if view_item_sessions > 0 else 0.0
        pct_of_all_sessions = round(100.0 * stats["ga4_sessions"] / sample_overall["ga4_sessions"], 2)
        conversion_stages.append(
            {
                "order": order_idx,
                "event_name": ev_name,
                "stage_label": stage_label,
                "ga4_sessions": stats["ga4_sessions"],
                "events": stats["events"],
                "distinct_users": stats["distinct_users"],
                "engagement_minutes": stats["engagement_minutes"],
                "pct_of_view_item": pct_of_view,
                "pct_of_all_sessions": pct_of_all_sessions,
                "is_anomaly": ev_name == "add_to_cart",
            }
        )

    payload = {
        "metadata": {
            "project": "HCL Website Traffic Analysis",
            "disclaimer": "Public Google GA4 sample dataset — not actual HCL website data.",
            "daily_period": {"start": df_daily["traffic_date_str"].min(), "end": df_daily["traffic_date_str"].max(), "days": int(len(df_daily))},
            "sample_date": "2020-11-01",
            "spike_threshold_events": 75000,
        },
        "daily_traffic": daily_records,
        "event_sample": {
            "overall": sample_overall,
            "event_types": event_types,
            "top_pages_page_view": top_pages_pv,
            "per_event_slices": per_event_slices,
            "per_location_slices": per_location_slices,
        },
        "conversion_analysis": {
            "stages": conversion_stages,
        },
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    return payload


if __name__ == "__main__":
    data = build_dashboard_data()
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes)")
    print("Daily rows:", len(data["daily_traffic"]))
    print("Sample overall:", json.dumps(data["event_sample"]["overall"], indent=2))
    print("Conversion stages:", [(s["event_name"], s["ga4_sessions"], s["events"]) for s in data["conversion_analysis"]["stages"]])
