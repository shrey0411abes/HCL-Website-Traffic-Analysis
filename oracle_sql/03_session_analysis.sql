
-- Session-level analysis using GA4 session identifiers.

WITH session_metrics AS (
    SELECT
        user_pseudo_id,
        ga_session_id,
        COUNT(*) AS total_events,

        SUM(
            CASE
                WHEN event_name = 'page_view' THEN 1
                ELSE 0
            END
        ) AS page_views,

        MIN(event_timestamp) AS first_event_timestamp,
        MAX(event_timestamp) AS last_event_timestamp

    FROM website_events
    GROUP BY user_pseudo_id, ga_session_id
)

SELECT
    COUNT(*) AS total_sessions,
    COUNT(DISTINCT user_pseudo_id) AS unique_users,
    ROUND(AVG(total_events), 2) AS avg_events_per_session,
    ROUND(AVG(page_views), 2) AS avg_pageviews_per_session,

    ROUND(
        AVG(
            (last_event_timestamp - first_event_timestamp)
            / 60000000
        ), 2
    ) AS avg_observed_duration_minutes

FROM session_metrics;
