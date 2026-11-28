
import pandas as pd


def calculate_traffic_kpis(input_file):
    """
    Calculate overall website traffic and session KPIs.
    """

    df = pd.read_csv(input_file)

    required_columns = [
        "total_events",
        "unique_users",
        "page_views",
        "unique_sessions"
    ]

    missing = [
        col for col in required_columns if col not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    if df[required_columns].isna().any().any():
        raise ValueError("Missing KPI values detected.")

    if (df[required_columns] < 0).any().any():
        raise ValueError("Negative KPI values detected.")

    total_events = df["total_events"].sum()
    total_page_views = df["page_views"].sum()

    total_daily_users = df["unique_users"].sum()
    total_daily_sessions = df["unique_sessions"].sum()

    if total_daily_sessions == 0:
        raise ValueError("Total sessions cannot be zero.")

    report = {
        "Total Events": total_events,
        "Total Page Views": total_page_views,
        "Sum of Daily Unique Users": total_daily_users,
        "Sum of Daily Sessions": total_daily_sessions,
        "Average Events per Session": round(
            total_events / total_daily_sessions, 2
        ),
        "Average Page Views per Session": round(
            total_page_views / total_daily_sessions, 2
        )
    }

    print("========== WEBSITE TRAFFIC KPI REPORT ==========")

    for metric, value in report.items():
        print(f"{metric}: {value}")

    return report


if __name__ == "__main__":
    calculate_traffic_kpis(
        "../data/cleaned_daily_website_traffic.csv"
    )
