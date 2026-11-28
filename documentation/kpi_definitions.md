# KPI Definitions

## 1. Overview

This document defines the key performance indicators (KPIs) used in the HCL Website Traffic & User Behaviour Analysis project.

KPIs are calculated from Google's public, obfuscated GA4 ecommerce sample dataset. Their interpretation depends on the underlying data granularity and calculation method.

## 2. Traffic KPIs (92-Day Daily Aggregate: `daily_website_traffic`)

| KPI / DAX Measure | Definition & Formula | Observed 92-Day Value |
|---|---|---:|
| Total Events | `SUM('daily_website_traffic'[total_events])` — total recorded event rows across 92 days | 4,295,584 |
| Total Page Views | `SUM('daily_website_traffic'[page_views])` — total `page_view` events across 92 days | 1,350,428 |
| Total Users (Daily Sum) | `SUM('daily_website_traffic'[unique_users])` — sum of daily distinct users (must NOT be labelled period distinct users) | 319,066 |
| Total Sessions (Daily Sum) | `SUM('daily_website_traffic'[unique_sessions])` — sum of daily distinct sessions (must NOT be labelled period distinct sessions) | 360,974 |
| Average Daily Users | `AVERAGE('daily_website_traffic'[unique_users])` — mean daily distinct users | 3,468.1 |
| Average Daily Sessions | `AVERAGE('daily_website_traffic'[unique_sessions])` — mean daily distinct sessions | 3,923.6 |
| Average Daily Page Views | `AVERAGE('daily_website_traffic'[page_views])` — mean daily page views | 14,678.6 |
| Average Daily Events | `AVERAGE('daily_website_traffic'[total_events])` — mean daily events | 46,691.1 |
| Events per Session (Daily Ratio) | `DIVIDE([Total Events], [Total Sessions (Daily Sum)], 0)` | 11.90 |
| Page Views per Session (Daily Ratio) | `DIVIDE([Total Page Views], [Total Sessions (Daily Sum)], 0)` | 3.74 |

**Important:** Adding daily distinct users or sessions does not produce the period-wide distinct count. A user or session may appear on multiple dates.

## 3. Engagement KPIs (1-Day Sample: `event_level_sample`, 1 Nov 2020 Only)

| KPI / DAX Measure | Definition | Observed 1-Day Value |
|---|---|---:|
| Sample Total Events | `COUNTROWS('event_level_sample')` — recorded events on 1 Nov 2020 | 31,272 |
| Sample Distinct Users | `DISTINCTCOUNT('event_level_sample'[user_pseudo_id])` | 2,365 |
| Sample GA4 Sessions | Distinct `(user_pseudo_id, ga_session_id)` pairs | 2,625 |
| Reconstructed Sessions | Python 30-minute inactivity-gap sessions (`sessionisation.py`) | 2,592 |
| Sample Events per GA4 Session | `DIVIDE([Sample Total Events], [Sample GA4 Sessions], 0)` | 11.91 |
| Sample Page Views per GA4 Session | `DIVIDE([Sample Page Views], [Sample GA4 Sessions], 0)` | 3.72 |
| Single-Page Session Rate (GA4 Sessions) | `(1,499 / 2,625) × 100` — sessions with exactly 1 `page_view` event (`04_bounce_analysis.sql` & Power BI DAX) | 57.10% |
| Single-Page Session Rate (Reconstructed) | `(1,479 / 2,592) × 100` — reconstructed 30-min sessions with exactly 1 `page_view` event | 57.06% |
| Sample Total Engagement Minutes | `DIVIDE(SUM('event_level_sample'[engagement_time_msec]), 60000, 0)` across 16,309 non-null events | 4,195.0 min |

**Single-Page Session Rate Formula:**

Single-Page Session Rate = (Single-page sessions / Total sessions in scope) × 100

This metric is a project-defined measure. It is not equivalent to the official GA4 bounce rate.

## 4. Conversion KPIs (1-Day Event-Presence Analysis, 1 Nov 2020)

| KPI | Definition | Recorded Events | GA4 Sessions Present |
|---|---|---:|---:|
| View Item (`view_item`) | Sessions/events with product-view activity | 3,380 | 537 |
| Add to Cart (`add_to_cart`) | Sessions/events with add-to-cart activity *(anomaly flag)* | 4 | 1 |
| Begin Checkout (`begin_checkout`) | Sessions/events with checkout-initiation activity | 127 | 95 |
| Add Shipping Info (`add_shipping_info`) | Sessions/events with shipping-step activity | 127 | 95 |
| Add Payment Info (`add_payment_info`) | Sessions/events with payment-step activity | 73 | 29 |
| Purchase (`purchase`) | Sessions/events with purchase activity | 14 | 13 |

These counts describe recorded event presence within a session. They should not automatically be interpreted as unique users, completed transactions, or a strictly chronological conversion funnel.

## 5. Session KPIs

| KPI | Definition |
|---|---|
| Reconstructed Sessions | Sessions generated using the project's sessionisation logic. |
| Events per Session | Number of events associated with a session. |
| Session Duration | Difference between the earliest and latest relevant event timestamps within a reconstructed session, where available. |
| Pages per Session | Number of page-view events recorded within a reconstructed session. |

## 6. Calculation and Interpretation Rules

1. Keep user identifiers such as `user_pseudo_id` as Text.
2. Distinguish event-level, session-level, and daily aggregated metrics.
3. Use distinct counts where the KPI requires unique users or sessions.
4. Do not sum daily distinct counts to represent period-wide distinct users or sessions.
5. Clearly identify whether a KPI is based on original GA4 session identifiers or reconstructed sessions.
6. Treat event counts as recorded events, not automatically as unique conversions.
7. Validate the data and calculation logic before making business conclusions.

## 7. Known Analytical Caveats

- The event-level sample covers one day and should not be treated as a complete representation of the full 92-day dataset.
- The event-level sample contains 31,272 events, 2,365 users, 2,625 original GA4 sessions, and 2,592 reconstructed sessions.
- The observed single-page session rate of 57.10% is a project-defined metric, not official GA4 bounce rate.
- The event-presence funnel does not prove that events occurred in chronological order.
- The recorded add-to-cart and begin-checkout event counts differ substantially. This may indicate a tracking or instrumentation issue and requires further investigation.

## 8. Conclusion

These definitions establish a consistent framework for interpreting the project's traffic, engagement, session, and conversion metrics. They help prevent misleading comparisons and ensure that dashboard reporting reflects the actual scope and granularity of the underlying data.