# Analytical Insights

## 1. Overview

This document records the analytical observations and interpretation considerations identified during the HCL Website Traffic & User Behaviour Analysis project.

The analysis uses Google's publicly available, obfuscated GA4 ecommerce sample dataset covering 1 November 2020 to 31 January 2021.

**Important:** This is a public Google sample dataset, not actual HCL website traffic data.

## 2. Traffic and User Activity (92-Day Daily Grain: 1 Nov 2020 – 31 Jan 2021)

Across the 92-day period, `daily_website_traffic.csv` records:

- **Total Events:** 4,295,584 (mean 46,691.13 / day)
- **Total Page Views:** 1,350,428 (mean 14,678.57 / day; 31.44% of total events)
- **Total Users (Daily Sum):** 319,066 (mean 3,468.11 / day)
- **Total Sessions (Daily Sum):** 360,974 (mean 3,923.63 / day)

Observed time-series and calendar patterns:

- **Monthly Distribution:** December 2020 recorded the highest volume (1,612,725 events; 477,520 page views), followed by November 2020 (1,472,712 events; 453,904 page views) and January 2021 (1,210,147 events; 419,004 page views).
- **Peak & Low Days:** Traffic peaked on **8 December 2020** (27,130 page views; 92,199 events; 6,689 daily users; 7,588 daily sessions) and reached its lowest point on **25 December 2020** (5,956 page views; 21,355 events).
- **Weekday vs Weekend Rhythm:** Mid-week days averaged substantially higher page views (Tuesday 17,633.2; Wednesday 17,417.9) than weekends (Saturday 11,568.2; Sunday 10,323.1).
- **Aggregation Boundary:** Daily distinct user and session counts cannot be summed into period-wide unique counts because returning users/sessions span multiple days.

## 3. User Behaviour and Session Analysis (1-Day Sample: 1 Nov 2020 Only)

Sessionisation provides a structured way to examine user interactions within browsing sessions.

The one-day event-level sample contains:

| Metric | Observed Value |
|---|---:|
| Total Events | 31,272 |
| Distinct Users | 2,365 |
| Original GA4 Sessions | 2,625 |
| Reconstructed Sessions (30-min rule) | 2,592 |

The -33 session difference between original GA4 sessions and reconstructed sessions demonstrates why the session definition and reconstruction method must be documented.

## 4. Engagement Observation

The observed single-page session rate is **57.10%** on original GA4 sessions (1,499 single-page sessions / 2,625 GA4 sessions, alongside 174 zero-page and 952 multi-page sessions; 57.06% or 1,479 / 2,592 on reconstructed sessions).

However:

- It is a project-defined measure.
- It is not equivalent to the official GA4 bounce rate.
- It should be interpreted alongside other engagement metrics (e.g., 4,195.0 total engagement minutes across 16,309 events with recorded `engagement_time_msec`) rather than in isolation.

## 5. Conversion Analysis (1-Day Sample: 1 Nov 2020 Only)

Using session-level event-presence logic (`05_conversion_funnel.sql` / `vw_conversion_funnel`), observed GA4 session presence across conversion-related stages is:

- `view_item`: **537** sessions (3,380 events)
- `add_to_cart`: **1** session (4 events)
- `begin_checkout`: **95** sessions (127 events)
- `add_shipping_info`: **95** sessions (127 events)
- `add_payment_info`: **29** sessions (73 events)
- `purchase`: **13** sessions (14 events; 0.50% of all 2,625 GA4 sessions)

A notable observation is the sharp gap between `add_to_cart` (1 session) and `begin_checkout` (95 sessions). The analysis identifies this as a potential tracking or instrumentation anomaly; it does **not** establish that users experienced checkout failures.

The event-presence funnel is also not a strictly chronological funnel. Event presence alone does not confirm that each user completed every stage in sequence.

## 6. Data Interpretation Considerations

The following principles should guide interpretation of the project's findings:

1. Keep event-level, session-level, and daily aggregated metrics separate.
2. Distinguish original GA4 sessions from reconstructed sessions.
3. Avoid interpreting event counts as unique users or completed transactions.
4. Treat unusual conversion-event differences as investigation points.
5. Consider the limited coverage of the one-day event-level sample.
6. Do not generalize sample observations to actual HCL website performance.

## 7. Business Intelligence Reporting

The Power BI dashboard is planned around three analytical areas:

### Traffic Overview
Focuses on traffic activity, users, sessions, and time-based patterns.

### User Behaviour
Focuses on engagement, session activity, and browsing behaviour.

### Conversion Analysis
Focuses on conversion-related event activity and funnel interpretation.

These dashboard sections are intended to make the analysis easier to explore and communicate.

## 8. Conclusion

The project establishes an end-to-end analytical workflow for studying website traffic and user behaviour through Python, SQL, and Power BI.

Its key value lies in combining structured data preparation, KPI analysis, session reconstruction, and transparent interpretation of analytical limitations.

The findings should always be understood within the scope of the public sample dataset and the project's documented calculation methods.