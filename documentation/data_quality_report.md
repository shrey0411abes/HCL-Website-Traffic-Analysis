# Data Quality Report

## 1. Overview

This report documents the data-quality considerations for the HCL Website Traffic & User Behaviour Analysis project.

The analysis uses Google's publicly available, obfuscated Google Analytics 4 (GA4) ecommerce sample dataset. The dataset covers 1 November 2020 to 31 January 2021 (92 days).

The dataset is a public sample and does not represent actual HCL website records.

## 2. Data Preparation

Python was used to perform the project's data preparation and analysis tasks.

The implemented scripts include:

- `data_cleaning.py` — data cleaning and preparation.
- `sessionisation.py` — reconstruction of sessions.
- `kpi_analysis.py` — calculation of analytical KPIs.

The prepared data was subsequently used for SQL analysis and Power BI reporting.

## 3. Data Granularity

The project works with data at different levels of granularity:

| Data Level | Description |
|---|---|
| Event Level | Individual recorded user interactions. |
| Session Level | Events grouped into reconstructed sessions. |
| Daily Level | Metrics aggregated by calendar date. |

These levels must be kept distinct during analysis. Combining them without appropriate aggregation can produce misleading results.

## 4. Event-Level Sample

The available event-level sample covers one day and contains:

| Metric | Observed Value |
|---|---:|
| Total Events | 31,272 |
| Distinct Users | 2,365 |
| Original GA4 Sessions | 2,625 |
| Reconstructed Sessions | 2,592 |

These values describe the one-day event-level sample only. They must not be interpreted as totals for the complete 92-day dataset.

## 5. Data Quality and Validation Considerations

### 5.1 User Identifier Data Type

The `user_pseudo_id` field must remain Text. Converting it to a numeric data type can affect identifier integrity.

### 5.2 Date Handling

Event dates should be stored and interpreted as Date values in Power BI to support accurate time-based analysis.

### 5.3 Session Identification & Reconstruction

In GA4, `ga_session_id` alone is not globally unique across users: the 1-day sample contains 2,587 distinct `ga_session_id` values but **2,625** distinct `(user_pseudo_id, ga_session_id)` session pairs. All SQL and Power BI session calculations therefore composite `user_pseudo_id` and `ga_session_id`.

Python 30-minute inactivity-gap reconstruction (`sessionisation.py`) produces **2,592** sessions (-33 vs original GA4 sessions) because the project's sessionisation logic may not reproduce every aspect of GA4's native session boundary processing.

### 5.4 Aggregation Consistency

Daily distinct user and session counts (`unique_users` = 319,066 daily sum; `unique_sessions` = 360,974 daily sum across 92 days) must not be added together to represent period-wide unique counts. The same user or session may occur on multiple dates.

### 5.5 Conversion Event Consistency

The event-level sample contains a substantial difference between recorded `add_to_cart` (1 session / 4 events) and `begin_checkout` (95 sessions / 127 events). This indicates a potential tracking or instrumentation inconsistency. It should be investigated rather than interpreted as confirmed checkout failure.

### 5.6 Engagement Time Nulls & SQL Artifact Scope

In `event_level_sample.csv`, 14,963 of 31,272 event rows have null `engagement_time_msec` (16,309 populated rows total 251,699,427 ms, or 4,195.0 minutes), so average engagement time per recorded event (15.43 s) differs from average engagement time per session (95.89 s). Oracle SQL scripts (`01_create_tables.sql`–`06_create_views.sql`) are preserved as project SQL artifacts; their logic has been verified directly against the CSV source data.

## 6. Analytical Limitations

### 6.1 Single-Page Session Rate

The observed single-page session rate is **57.10%** under the SQL/Power BI GA4-session definition (`1,499` single-page sessions out of `2,625` GA4 sessions; `174` zero-page sessions; `952` multi-page sessions). Under Python's 30-minute reconstructed session logic, the single-page session rate is **57.06%** (`1,479` of `2,592`). Neither metric is the official GA4 bounce rate.

### 6.2 Funnel Interpretation

The event-presence funnel identifies whether relevant event types are present. It does not establish that those events occurred in the expected chronological order.

### 6.3 Sample Coverage

The event-level sample represents only one day. Event-level findings should not automatically be generalized to the entire 92-day dataset.

### 6.4 Source Dataset

The data is a public, obfuscated Google GA4 sample. Findings cannot be treated as verified operational performance of HCL's actual website.

## 7. Recommendations

1. Preserve original user identifiers and their data types.
2. Validate date and timestamp fields before analysis.
3. Keep event-level and session-level calculations separate.
4. Document the logic used for reconstructed sessions.
5. Investigate unusual differences between conversion-related event counts.
6. Label derived metrics clearly in dashboards.
7. Avoid business conclusions that exceed the available dataset's scope.

## 8. Conclusion

The dataset supports a practical demonstration of website traffic and user behaviour analysis. However, accurate interpretation requires attention to data granularity, session reconstruction, event tracking, and sample coverage.

Documenting these limitations helps ensure that the project's SQL analysis, KPIs, and Power BI dashboards remain transparent and analytically responsible.