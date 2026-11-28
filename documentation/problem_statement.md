# Problem Statement

## Project Title
HCL Website Traffic & User Behaviour Analysis

## 1. Background

Understanding website traffic and user behaviour is essential for evaluating digital performance. Website analytics can reveal how visitors arrive at a website, which pages and events attract engagement, how users navigate through different stages, and where potential conversion opportunities exist.

This project uses Google's publicly available, obfuscated Google Analytics 4 (GA4) ecommerce sample dataset to demonstrate a structured website analytics workflow. The dataset covers the period from **1 November 2020 to 31 January 2021**.

**Data-source clarification:** The dataset is a public Google GA4 sample. It is not actual or confidential HCL website traffic data. The HCL project title describes the analytical case study, not the ownership or origin of the dataset.

## 2. Problem Definition

Raw website analytics data can be difficult to interpret because it contains event-level records, user identifiers, timestamps, traffic attributes, and engagement information.

The key problem is to transform this raw data into structured, meaningful, and interpretable insights that help evaluate:

- Website traffic patterns over time.
- User activity and engagement behaviour.
- Session-level browsing patterns.
- Event activity and conversion-related behaviour.
- Potential data-quality and tracking inconsistencies.

## 3. Project Objectives

1. Clean and prepare the raw analytics data using Python.
2. Analyse website traffic and user behaviour through structured KPIs.
3. Reconstruct sessions and examine session-level activity.
4. Use SQL to perform analytical queries and create reusable database views.
5. Develop interactive Power BI dashboards for exploring traffic, behaviour, and conversion performance.
6. Identify analytical patterns, potential anomalies, and areas requiring further investigation.

## 4. Scope

The project includes:

- Python-based data cleaning, sessionisation, and KPI analysis.
- SQL-based table creation, data analysis, and analytical views using Oracle FreeSQL.
- Power BI data modelling and dashboard development.
- Documentation of KPI definitions, data quality, and analytical findings.

## 5. Expected Outcome

The expected outcome is an end-to-end website analytics case study that demonstrates how raw event data can be processed, analysed, and presented through an interactive business intelligence solution.

The final deliverables include Python scripts, SQL scripts, processed datasets, Power BI files, and supporting project documentation.

## 6. Analytical Limitations

- Findings are based on Google's public, obfuscated sample dataset and should not be interpreted as actual HCL business performance.
- The sample covers a limited historical period.
- Event-level, session-level, and daily aggregated metrics have different levels of granularity.
- Reconstructed sessions and derived KPIs may not exactly match official GA4 reporting.
- Event-presence funnel analysis does not necessarily establish chronological conversion.
- Potential tracking anomalies require validation before business conclusions can be drawn.

## 7. Conclusion

This project demonstrates a practical data analytics workflow combining Python, SQL, and Power BI to examine website traffic and user behaviour. It focuses on data preparation, analytical accuracy, KPI interpretation, and effective business intelligence reporting.