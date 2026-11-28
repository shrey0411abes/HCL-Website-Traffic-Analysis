
import pandas as pd

REQUIRED_COLUMNS = [
    "event_timestamp",
    "event_name",
    "user_pseudo_id",
    "ga_session_id"
]


def sessionise_events(input_file, output_file):
    """
    Reconstruct user sessions using a 30-minute inactivity threshold.
    Preserve original GA4 session identifiers for comparison.
    """

    df = pd.read_csv(
        input_file,
        dtype={"user_pseudo_id": "string"}
    )

    missing_columns = [
        col for col in REQUIRED_COLUMNS if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(f"Missing columns: {missing_columns}")

    if df[REQUIRED_COLUMNS].isna().any().any():
        raise ValueError("Missing values found in required columns.")

    df["event_timestamp"] = pd.to_numeric(
        df["event_timestamp"], errors="coerce"
    )

    if df["event_timestamp"].isna().any():
        raise ValueError("Invalid event timestamps detected.")

    df["ga_session_id"] = pd.to_numeric(
        df["ga_session_id"], errors="coerce"
    )

    if df["ga_session_id"].isna().any():
        raise ValueError("Invalid GA4 session IDs detected.")

    df["event_datetime"] = pd.to_datetime(
        df["event_timestamp"],
        unit="us",
        utc=True
    )

    df = df.sort_values(
        ["user_pseudo_id", "event_timestamp"]
    ).reset_index(drop=True)

    df["ga4_session_key"] = (
        df["user_pseudo_id"]
        + "_"
        + df["ga_session_id"].astype("string")
    )

    df["time_gap"] = (
        df.groupby("user_pseudo_id")["event_datetime"].diff()
    )

    df["new_session"] = (
        df["time_gap"].isna()
        | (df["time_gap"] > pd.Timedelta(minutes=30))
    )

    df["session_number"] = (
        df.groupby("user_pseudo_id")["new_session"]
        .cumsum()
        .astype("int64")
    )

    df["reconstructed_session_key"] = (
        df["user_pseudo_id"]
        + "_"
        + df["session_number"].astype("string")
    )

    ga4_sessions = df["ga4_session_key"].nunique()
    reconstructed_sessions = (
        df["reconstructed_session_key"].nunique()
    )

    df.to_csv(output_file, index=False)

    print("========== SESSIONISATION REPORT ==========")
    print("Total events:", len(df))
    print("Unique users:", df["user_pseudo_id"].nunique())
    print("GA4 sessions:", ga4_sessions)
    print("Reconstructed sessions:", reconstructed_sessions)
    print("Difference:", reconstructed_sessions - ga4_sessions)
    print(
        "Average events per reconstructed session:",
        round(len(df) / reconstructed_sessions, 2)
    )
    print("Sessionised dataset saved to:", output_file)

    return df


if __name__ == "__main__":
    sessionise_events(
        input_file="../data/event_level_sample.csv",
        output_file="../data/sessionised_events.csv"
    )
