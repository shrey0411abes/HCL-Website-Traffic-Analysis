# Analytical Insights

## 1. Overview

This document records the analytical observations and interpretation considerations identified during the HCL Website Traffic & User Behaviour Analysis project.

The analysis uses Google's publicly available, obfuscated GA4 ecommerce sample dataset covering 1 November 2020 to 31 January 2021.

**Important:** This is a public Google sample dataset, not actual HCL website traffic data.

## 2. Traffic and User Activity

The project examines website traffic through daily event activity, distinct users, and session counts.

The following considerations are important when interpreting traffic trends:

- Daily activity can help identify changes in website usage over time.
- Distinct users and sessions should be calculated at the appropriate reporting-period level.
- Daily distinct counts cannot simply be added to obtain period-wide unique counts.
- Event volume and unique-user volume measure different aspects of website activity.

## 3. User Behaviour and Session Analysis

Sessionisation provides a structured way to examine user interactions within reconstructed browsing sessions.

The one-day event-level sample contains:

| Metric | Observed Value |
|---|---:|
| Total Events | 31,272 |
| Distinct Users | 2,365 |
| Original GA4 Sessions | 2,625 |
| Reconstructed Sessions | 2,592 |

The difference between original and reconstructed session counts demonstrates why the session definition and reconstruction method must be documented.

## 4. Engagement Observation

The observed single-page session rate is 57.10%, calculated using the project's reconstructed session logic.

This metric can help describe sessions containing only one page-view event.

However:

- It is a project-defined measure.
- It is not equivalent to the official GA4 bounce rate.
- It should be interpreted alongside other engagement metrics rather than in isolation.

## 5. Conversion Analysis

The project examines conversion-related events such as:

- Product views.
- Add-to-cart activity.
- Checkout initiation.
- Purchase activity.

A notable observation in the one-day event-level sample is the difference between recorded add-to-cart and begin-checkout event counts.

The available analysis identifies this as a potential tracking or instrumentation anomaly. It does not establish that users experienced checkout failures.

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