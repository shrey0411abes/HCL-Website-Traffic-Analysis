
WITH session_funnel AS (
    SELECT
        user_pseudo_id,
        ga_session_id,

        MAX(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS viewed_item,
        MAX(CASE WHEN event_name = 'add_to_cart' THEN 1 ELSE 0 END) AS added_to_cart,
        MAX(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS began_checkout,
        MAX(CASE WHEN event_name = 'add_shipping_info' THEN 1 ELSE 0 END) AS added_shipping,
        MAX(CASE WHEN event_name = 'add_payment_info' THEN 1 ELSE 0 END) AS added_payment,
        MAX(CASE WHEN event_name = 'purchase' THEN 1 ELSE 0 END) AS purchased

    FROM website_events
    GROUP BY user_pseudo_id, ga_session_id
),

funnel_counts AS (
    SELECT
        SUM(viewed_item) AS view_item_sessions,
        SUM(added_to_cart) AS add_to_cart_sessions,
        SUM(began_checkout) AS checkout_sessions,
        SUM(added_shipping) AS shipping_sessions,
        SUM(added_payment) AS payment_sessions,
        SUM(purchased) AS purchase_sessions
    FROM session_funnel
)

SELECT 1 AS sort_order, 'View Item' AS funnel_stage,
       view_item_sessions AS sessions,
       100.00 AS pct_of_view_item
FROM funnel_counts

UNION ALL

SELECT 2, 'Add to Cart', add_to_cart_sessions,
       ROUND(100.0 * add_to_cart_sessions / NULLIF(view_item_sessions, 0), 2)
FROM funnel_counts

UNION ALL

SELECT 3, 'Begin Checkout', checkout_sessions,
       ROUND(100.0 * checkout_sessions / NULLIF(view_item_sessions, 0), 2)
FROM funnel_counts

UNION ALL

SELECT 4, 'Add Shipping Info', shipping_sessions,
       ROUND(100.0 * shipping_sessions / NULLIF(view_item_sessions, 0), 2)
FROM funnel_counts

UNION ALL

SELECT 5, 'Add Payment Info', payment_sessions,
       ROUND(100.0 * payment_sessions / NULLIF(view_item_sessions, 0), 2)
FROM funnel_counts

UNION ALL

SELECT 6, 'Purchase', purchase_sessions,
       ROUND(100.0 * purchase_sessions / NULLIF(view_item_sessions, 0), 2)
FROM funnel_counts

ORDER BY sort_order;
