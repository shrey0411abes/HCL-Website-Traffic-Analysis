# HCL Website Traffic & User Behaviour Analysis

An end-to-end data analytics project focused on understanding website traffic, user behaviour, engagement patterns, and conversion performance using Python, Oracle SQL, and Microsoft Power BI.

## Project Overview

This project analyses Google's publicly available, obfuscated GA4 ecommerce sample dataset to explore website traffic patterns and user interactions.

The objective is to transform raw website analytics data into meaningful insights through data cleaning, sessionisation, SQL-based analysis, KPI development, and interactive dashboard development.

**Dataset period:** 1 November 2020 – 31 January 2021 (92 days)

**Important:** This project uses Google's public sample dataset. It does not represent actual traffic data from HCL's own website.

## Project Objectives

- Analyse website traffic trends over time.
- Understand user engagement and browsing behaviour.
- Examine sessions, page views, and interaction patterns.
- Analyse conversion-related events and funnel performance.
- Identify potential data quality and tracking anomalies.
- Build meaningful KPIs and interactive Power BI dashboards.
- Convert raw analytical data into actionable business insights.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Data cleaning, transformation, sessionisation, and analysis |
| Pandas | Data manipulation and processing |
| Google BigQuery Sandbox | Accessing the public GA4 sample dataset |
| Oracle FreeSQL | Relational data storage and SQL analysis |
| Microsoft Power BI | Interactive dashboard development |
| Git & GitHub | Version control and project management |

## Project Workflow

1. **Data Acquisition** – Access the public GA4 ecommerce sample dataset.
2. **Data Cleaning** – Process and prepare the analytical data using Python.
3. **Sessionisation** – Analyse user sessions and reconstruct session-level behaviour.
4. **SQL Analysis** – Perform traffic, session, engagement, and conversion analysis using Oracle SQL.
5. **KPI Development** – Define and calculate relevant website performance metrics.
6. **Dashboard Development** – Prepare Power BI reports for visual exploration.
7. **Insights & Interpretation** – Identify patterns, anomalies, and business-relevant findings.

## Repository Structure

```text
HCL-Website-Traffic-Analysis/
│
├── data/
│   ├── daily_website_traffic.csv
│   └── event_level_sample.csv
│
├── documentation/
│   ├── data_quality_report.md
│   ├── insights.md
│   ├── kpi_definitions.md
│   └── problem_statement.md
│
├── oracle_sql/
│   ├── 01_create_tables.sql
│   ├── 02_load_data.sql
│   ├── 03_session_analysis.sql
│   ├── 04_bounce_analysis.sql
│   ├── 05_conversion_funnel.sql
│   └── 06_create_views.sql
│
├── powerbi/
│   ├── HCL_Website_Traffic_Analysis.pbip
│   ├── HCL_Website_Traffic_Analysis.pbix
│   ├── HCL_Website_Traffic_Analysis.Report/
│   └── HCL_Website_Traffic_Analysis.SemanticModel/
│
├── python/
│   ├── data_cleaning.py
│   ├── sessionisation.py
│   └── kpi_analysis.py
│
├── requirements.txt
├── .gitignore
└── README.md
```

## Key Analytical Areas

### 1. Website Traffic Analysis
- Daily website traffic trends
- Unique users
- Page views
- Website activity and event volumes

### 2. User Behaviour Analysis
- User sessions and session duration
- Engagement patterns
- Page-level interactions
- Single-page session analysis

### 3. Conversion Analysis
- Add-to-cart activity
- Checkout events
- Purchase-related activity
- Event-based conversion funnel analysis

## Important Analytical Considerations

- Daily unique-user and session counts must not be summed and interpreted as period-level distinct counts.
- The event-level sample covers a single day and should not be treated as a complete representation of the 92-day dataset.
- `user_pseudo_id` must be preserved as a text identifier.
- The calculated single-page session rate is not the official GA4 bounce rate.
- Event-presence funnel analysis does not establish chronological event progression.
- Differences between `add_to_cart` and `begin_checkout` event counts require investigation and should not automatically be interpreted as checkout failures.

## Power BI Deliverable

The project includes:

- `.pbix` — Power BI Desktop report file.
- `.pbip` — Power BI Project source format.
- Report definition and semantic model source files.

The intended dashboard structure consists of three analytical pages:

1. Traffic Overview
2. User Behaviour
3. Conversion Analysis

## Getting Started

### Prerequisites

- Python 3.x
- Oracle FreeSQL account
- Microsoft Power BI Desktop
- Git

### Clone the Repository

```bash
git clone git clone https://github.com/shrey0411abes/HCL-Website-Traffic-Analysis.git
cd HCL-Website-Traffic-Analysis
```

### Set Up Python Environment

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install the project dependencies:

```bash
pip install -r requirements.txt
```

### Explore the Analysis

- Explore Python scripts in the `python/` directory.
- Review SQL queries in the `oracle_sql/` directory.
- Open the Power BI `.pbix` file using Power BI Desktop.
- Refer to the `documentation/` directory for analytical documentation.

## Project Status

The Python cleaning, sessionisation, and KPI analysis work has been completed and tested. Oracle table creation, SQL analysis, and analytical views have also been completed and verified.

Power BI data import and project setup have been completed. Dashboard development and documentation are part of the remaining work.

## Author

**Shrey Kumar Gupta**

Data Analytics | Python | SQL | Power BI

---

*This project is developed for practical learning and demonstration of an end-to-end website analytics workflow.*