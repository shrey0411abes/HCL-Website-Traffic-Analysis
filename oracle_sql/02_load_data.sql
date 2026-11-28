
-- Daily traffic CSV imported through Oracle FreeSQL Data Loading.
-- Source: data/daily_website_traffic.csv
-- Imported rows: 92
-- Failed rows: 0

SELECT
    COUNT(*) AS total_records,
    MIN(traffic_date) AS first_date,
    MAX(traffic_date) AS last_date,
    SUM(total_events) AS total_events,
    SUM(page_views) AS total_page_views
FROM daily_website_traffic;
