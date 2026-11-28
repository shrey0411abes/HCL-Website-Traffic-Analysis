
import pandas as pd


REQUIRED_COLUMNS = [
    "traffic_date",
    "total_events",
    "unique_users",
    "page_views",
    "unique_sessions"
]

METRIC_COLUMNS = [
    "total_events",
    "unique_users",
    "page_views",
    "unique_sessions"
]


def clean_daily_traffic(input_file, output_file):
    """
    Load, validate, clean and save daily website traffic data.
    """

    # Load dataset
    df = pd.read_csv(input_file)

    # Validate required columns
    missing_columns = [
        col for col in REQUIRED_COLUMNS if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(f"Missing columns: {missing_columns}")

    df = df[REQUIRED_COLUMNS].copy()

    # Convert date column
    df["traffic_date"] = pd.to_datetime(
        df["traffic_date"], errors="coerce"
    )

    if df["traffic_date"].isna().any():
        raise ValueError("Invalid or missing dates detected.")

    # Convert metric columns to numeric
    for col in METRIC_COLUMNS:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    if df[METRIC_COLUMNS].isna().any().any():
        raise ValueError("Missing or non-numeric metric values detected.")

    # Validate integer values
    for col in METRIC_COLUMNS:
        if (df[col] % 1 != 0).any():
            raise ValueError(f"Non-integer values found in {col}.")

        df[col] = df[col].astype("int64")

    # Check negative values
    if (df[METRIC_COLUMNS] < 0).any().any():
        raise ValueError("Negative metric values detected.")

    # Check duplicate dates
    if df["traffic_date"].duplicated().any():
        raise ValueError("Duplicate dates detected.")

    # Sort data chronologically
    df = df.sort_values("traffic_date").reset_index(drop=True)

    # Verify continuous date range
    expected_dates = pd.date_range(
        start=df["traffic_date"].min(),
        end=df["traffic_date"].max(),
        freq="D"
    )

    if not df["traffic_date"].equals(
        pd.Series(expected_dates, name="traffic_date")
    ):
        raise ValueError("Missing dates detected in the date range.")

    # Validate logical consistency
    if (df["page_views"] > df["total_events"]).any():
        raise ValueError("Page views cannot exceed total events.")

    if (df["unique_users"] > df["total_events"]).any():
        raise ValueError("Unique users cannot exceed total events.")

    if (df["unique_sessions"] > df["total_events"]).any():
        raise ValueError("Unique sessions cannot exceed total events.")

    # Save cleaned dataset
    df.to_csv(output_file, index=False)

    # Display data quality report
    print("========== DATA QUALITY REPORT ==========")
    print("Rows:", len(df))
    print("Columns:", len(df.columns))
    print(
        "Date range:",
        df["traffic_date"].min().date(),
        "to",
        df["traffic_date"].max().date()
    )
    print("Missing values:", df.isna().sum().sum())
    print("Duplicate dates:", df["traffic_date"].duplicated().sum())
    print("Negative values:", (df[METRIC_COLUMNS] < 0).sum().sum())

    print("\n========== DATASET TOTALS ==========")
    print("Total events:", df["total_events"].sum())
    print("Total page views:", df["page_views"].sum())
    print("Sum of daily unique users:", df["unique_users"].sum())
    print("Sum of daily sessions:", df["unique_sessions"].sum())

    print("\nCleaned dataset saved to:", output_file)

    return df


if __name__ == "__main__":
    clean_daily_traffic(
        input_file="../data/daily_website_traffic.csv",
        output_file="../data/cleaned_daily_website_traffic.csv"
    )
