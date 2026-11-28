-- ============================================================
-- HCL WEBSITE TRAFFIC & USER BEHAVIOUR ANALYSIS
-- File: 01_create_tables.sql
-- Purpose: Create source tables for Oracle SQL analysis
-- Source: Public Google GA4 sample dataset
-- ============================================================


-- 1. DAILY WEBSITE TRAFFIC TABLE

CREATE TABLE daily_website_traffic (
    traffic_date       DATE,
    total_events       NUMBER(12,0),
    unique_users       NUMBER(12,0),
    page_views         NUMBER(12,0),
    unique_sessions    NUMBER(12,0)
);


-- 2. WEBSITE EVENTS TABLE

CREATE TABLE website_events (
    event_date              VARCHAR2(8),
    event_timestamp         NUMBER(20,0),
    event_name              VARCHAR2(100),
    user_pseudo_id          VARCHAR2(100),
    ga_session_id           NUMBER(20,0),
    engagement_time_msec    NUMBER(20,0),
    page_location           VARCHAR2(2000)
);


-- ============================================================
-- TABLE CREATION COMPLETE
--
-- daily_website_traffic:
-- Daily aggregated website traffic data.
--
-- website_events:
-- Event-level user interaction data used for session,
-- single-page-session, and conversion analysis.
--
-- Note:
-- user_pseudo_id is stored as VARCHAR2 to preserve
-- the original identifier without numeric conversion.
-- event_timestamp is stored as NUMBER because it contains
-- microsecond-based timestamps.
-- ============================================================