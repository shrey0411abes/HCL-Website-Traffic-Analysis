
-- Session classification based on page_view events.

WITH session_metrics AS (
    SELECT
        user_pseudo_id,
        ga_session_id,
        SUM(
            CASE
                WHEN event_name = 'page_view' THEN 1
                ELSE 0
            END
        ) AS page_views
    FROM website_events
    GROUP BY user_pseudo_id, ga_session_id
)

SELECT
    COUNT(*) AS total_sessions,

    SUM(CASE WHEN page_views = 0 THEN 1 ELSE 0 END)
        AS zero_page_sessions,

    SUM(CASE WHEN page_views = 1 THEN 1 ELSE 0 END)
        AS single_page_sessions,

    SUM(CASE WHEN page_views > 1 THEN 1 ELSE 0 END)
        AS multi_page_sessions,

    ROUND(
        100.0 * SUM(
            CASE WHEN page_views = 1 THEN 1 ELSE 0 END
        ) / NULLIF(COUNT(*), 0), 2
    ) AS single_page_session_rate,

    ROUND(AVG(page_views), 2)
        AS avg_page_views_per_session

FROM session_metrics;
