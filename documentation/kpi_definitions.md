# KPI Definitions

## 1. Overview

This document defines the key performance indicators (KPIs) used in the HCL Website Traffic & User Behaviour Analysis project.

KPIs are calculated from Google's public, obfuscated GA4 ecommerce sample dataset. Their interpretation depends on the underlying data granularity and calculation method.

## 2. Traffic KPIs

| KPI | Definition |
|---|---|
| Total Events | Total number of recorded event rows. |
| Total Users | Count of distinct user identifiers within the selected dataset or reporting period. |
| Total Sessions | Count of distinct session identifiers within the relevant dataset or reporting period. |
| Daily Active Users | Distinct users recorded on a particular date. |
| Daily Sessions | Distinct sessions recorded on a particular date. |

**Important:** Adding daily distinct users or sessions does not produce the period-wide distinct count. A user or session may appear on multiple dates.

## 3. Engagement KPIs

| KPI | Definition |
|---|---|
| Engaged Activity | Recorded events and interactions used to examine user activity. |
| Events per Session | Total events divided by the number of sessions, using consistent data scope. |
| Single-Page Session Rate | Percentage of reconstructed sessions containing only one page-view event, based on the project's sessionisation logic. |

**Single-Page Session Rate Formula:**

Single-Page Session Rate = (Single-page sessions / Total reconstructed sessions) × 100

This metric is a project-defined measure. It is not equivalent to the official GA4 bounce rate.

## 4. Conversion KPIs

| KPI | Definition |
|---|---|
| Product View Events | Number of recorded product-view events. |
| Add-to-Cart Events | Number of recorded add-to-cart events. |
| Begin-Checkout Events | Number of recorded checkout-initiation events. |
| Purchase Events | Number of recorded purchase events. |

These event counts describe recorded activity. They should not automatically be interpreted as unique users, completed transactions, or a strictly chronological conversion funnel.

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