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

### 5.3 Session Reconstruction

Reconstructed sessions may differ from original GA4 sessions because the project's sessionisation logic may not reproduce every aspect of GA4's native session processing.

### 5.4 Aggregation Consistency

Daily distinct user and session counts must not be added together to represent period-wide unique counts. The same user or session may occur on multiple dates.

### 5.5 Conversion Event Consistency

The event-level sample contains a substantial difference between recorded `add_to_cart` and `begin_checkout` events. This may indicate tracking or instrumentation inconsistencies. It should be investigated rather than interpreted as confirmed checkout failure.

## 6. Analytical Limitations

### 6.1 Single-Page Session Rate

The observed single-page session rate is 57.10%. It is calculated using the project's reconstructed session logic and is not the official GA4 bounce rate.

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