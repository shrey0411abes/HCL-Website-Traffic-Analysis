# HCL Website Traffic & User Behaviour Analysis

An end-to-end data analytics project focused on understanding website traffic, user behaviour, engagement patterns, and conversion performance using Python, Oracle SQL, Microsoft Power BI, and an interactive web dashboard.

## Project Overview

This project analyses Google's publicly available, obfuscated GA4 ecommerce sample dataset to explore website traffic patterns and user interactions.

The objective is to transform raw website analytics data into meaningful insights through data cleaning, sessionisation, SQL-based analysis, KPI development, and interactive dashboard development.

**Dataset period:** 1 November 2020 – 31 January 2021 (92 days)

**Important:** This project uses Google's public sample dataset. It does not represent actual traffic data from HCL's own website.

## Live Dashboard

**Production Web Dashboard:**  
https://hcl-website-traffic-analysis-webdas.vercel.app/

The web dashboard provides three analytical views:

1. Traffic Overview
2. User Behaviour
3. Conversion Analysis

The dashboard is deployed as a zero-build, dependency-free static web application using HTML, CSS, and JavaScript.

## Project Objectives

- Analyse website traffic trends over time.
- Understand user engagement and browsing behaviour.
- Examine sessions, page views, and interaction patterns.
- Analyse conversion-related events and funnel performance.
- Identify potential data quality and tracking anomalies.
- Build meaningful KPIs and interactive Power BI dashboards.
- Convert raw analytical data into actionable business insights.
- Provide an interactive web-based presentation of the analytical results.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Data cleaning, transformation, sessionisation, and analysis |
| Pandas | Data manipulation and processing |
| Google BigQuery | Accessing the public GA4 sample dataset |
| Oracle FreeSQL | Relational data storage and SQL analysis |
| Microsoft Power BI | Interactive dashboard development |
| HTML / CSS / JavaScript | Interactive web dashboard development |
| Vercel | Production deployment of the web dashboard |
| Git & GitHub | Version control and project management |

## Project Workflow

1. **Data Acquisition** – Access the public GA4 ecommerce sample dataset.
2. **Data Cleaning** – Process and prepare the analytical data using Python.
3. **Sessionisation** – Analyse user sessions and reconstruct session-level behaviour.
4. **SQL Analysis** – Perform traffic, session, engagement, and conversion analysis using Oracle SQL.
5. **KPI Development** – Define and calculate relevant website performance metrics.
6. **Dashboard Development** – Prepare Power BI reports and an interactive web dashboard for visual exploration.
7. **Insights & Interpretation** – Identify patterns, anomalies, and business-relevant findings.
8. **Deployment** – Publish the interactive web dashboard to Vercel for production access.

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
│   ├── powerbi_dashboard_design.md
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
├── web_dashboard/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── app.js
│   │   ├── charts.js
│   │   └── views.js
│   ├── data/
│   │   └── dashboard_data.json
│   ├── build_data.py
│   └── serve.py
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
- Custom Power BI theme (`HCL_Analytics_Theme.json`).

The dashboard consists of three analytical pages:

1. Traffic Overview
2. User Behaviour
3. Conversion Analysis

The PBIP project contains the semantic model, DAX measures, report definitions, visual configurations, and supporting UI elements required to reproduce the Power BI report.

## Web Dashboard

The project also includes a standalone interactive web dashboard located in `web_dashboard/`.

The web dashboard provides:

- Three analytical views matching the Power BI structure.
- Interactive date filtering.
- Cross-filter interactions.
- KPI cards.
- Traffic and user/session trend visualisations.
- Event-volume and conversion analysis.
- Monthly traffic summary.
- Responsive dashboard layout.
- Subtle ambient background motion and UI transitions.
- Reduced-motion accessibility support.

The web dashboard is intentionally implemented without external animation libraries, heavy JavaScript animation loops, Canvas, WebGL, or additional npm dependencies.

### Production Deployment

The production dashboard is deployed on Vercel:

**Live Dashboard:**  
https://hcl-website-traffic-analysis-webdas.vercel.app/

## Getting Started

### Prerequisites

- Python 3.x
- Oracle FreeSQL account
- Microsoft Power BI Desktop
- Git

### Clone the Repository

```bash
git clone https://github.com/shrey0411abes/HCL-Website-Traffic-Analysis.git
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
- Open the Power BI `.pbix` / `.pbip` file using Power BI Desktop.
- Review dashboard specifications in the `documentation/` directory.

### Launch the Web Dashboard Locally

```bash
python web_dashboard/serve.py
```

Then open:

```text
http://127.0.0.1:8050
```

The production version is available at:

```text
https://hcl-website-traffic-analysis-webdas.vercel.app/
```

## Key Validated Metrics Summary

### 92-Day Daily Aggregate (`daily_website_traffic`, 1 Nov 2020 – 31 Jan 2021)

- **Total Events:** 4,295,584 (Avg 46,691.1 / day)
- **Total Page Views:** 1,350,428 (Avg 14,678.6 / day)
- **Total Users (Daily Sum):** 319,066 (Avg 3,468.1 / day) — *sum of daily unique users, not period-wide distinct users*
- **Total Sessions (Daily Sum):** 360,974 (Avg 3,923.6 / day) — *sum of daily unique sessions, not period-wide distinct sessions*

### 1-Day Event-Level Sample (`event_level_sample`, 1 Nov 2020 Only)

- **Sample Events:** 31,272
- **Distinct Users:** 2,365
- **Original GA4 Sessions:** 2,625
- **Reconstructed Sessions (30-min):** 2,592
- **Single-Page Session Rate:** 57.10% on GA4 sessions (1,499 / 2,625; not official GA4 bounce rate)
- **Reconstructed Single-Page Session Rate:** 57.06% (1,479 / 2,592)
- **Conversion Event-Presence Anomaly:** `add_to_cart` appears in 1 session (4 events) vs `begin_checkout` in 95 sessions (127 events), indicating a potential tracking/instrumentation inconsistency rather than proven checkout failure.

## Project Status

- **Python (`python/`):** Data cleaning, 30-minute sessionisation, and KPI calculation scripts completed and verified against `data/`.
- **Oracle SQL (`oracle_sql/`):** Table DDL, analytical queries, and 4 reusable analytical views (`vw_daily_traffic`, `vw_session_metrics`, `vw_bounce_summary`, `vw_conversion_funnel`) completed as project SQL artifacts.
- **Power BI (`powerbi/`):** PBIP semantic model, DAX measures, custom theme (`HCL_Analytics_Theme.json`), and 3-page PBIR dashboard (`Traffic Overview`, `User Behaviour`, `Conversion Analysis`) implemented.
- **Web Dashboard (`web_dashboard/`):** Interactive zero-build HTML/CSS/JavaScript dashboard completed, regression-tested, and deployed to Vercel production.
- **Documentation (`documentation/`):** Problem statement, KPI definitions, data quality report, analytical insights, and Power BI dashboard design specification completed.
- **Repository:** Project source code, analytical artifacts, dashboard definitions, documentation, and deployment-ready web dashboard are version-controlled in GitHub.

## Author

**Shrey Kumar Gupta**

Data Analytics | Python | SQL | Power BI | Web Analytics

---

*This project is developed for practical learning and demonstration of an end-to-end website analytics workflow.*