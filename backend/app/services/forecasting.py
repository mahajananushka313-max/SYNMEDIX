from datetime import date, timedelta
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error


def _generate_historical_series(medicine_id: str, facility_id: str, days: int = 90) -> pd.DataFrame:
    seed = abs(hash(f"{medicine_id}:{facility_id}")) % 10000
    rng = np.random.default_rng(seed)

    base_map = {
        "MED-001": 45.0,
        "MED-002": 14.0,
        "MED-003": 26.0,
        "MED-004": 70.0,
    }
    base = base_map.get(medicine_id, 30.0)
    dates = [date.today() - timedelta(days=days - i) for i in range(days)]

    records = []
    for idx, d in enumerate(dates):
        dow = d.weekday()
        weekend_factor = 0.85 if dow >= 5 else 1.05
        trend = 1.0 + (idx / days) * 0.12
        noise = rng.normal(0, base * 0.08)
        consumption = max(1.0, round(base * weekend_factor * trend + noise, 1))
        records.append(
            {
                "date": d,
                "day_idx": idx,
                "day_of_week": dow,
                "is_weekend": 1 if dow >= 5 else 0,
                "consumption": consumption,
            }
        )
    df = pd.DataFrame(records)
    df["rolling_7"] = df["consumption"].rolling(7, min_periods=1).mean()
    return df


def _wape(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    denom = np.sum(np.abs(y_true))
    if denom == 0:
        return 0.0
    return float(np.sum(np.abs(y_true - y_pred)) / denom * 100.0)


def run_demand_forecast(medicine_id: str, facility_id: str, horizon_days: int = 30, current_stock: int = 180):
    df = _generate_historical_series(medicine_id, facility_id, days=90)
    features = ["day_idx", "day_of_week", "is_weekend", "rolling_7"]

    # Chronological train/test split (last 18 days held out)
    split_idx = len(df) - 18
    train_df = df.iloc[:split_idx]
    test_df = df.iloc[split_idx:]

    X_train, y_train = train_df[features], train_df["consumption"].values
    X_test, y_test = test_df[features], test_df["consumption"].values

    # 1. Moving Average Baseline
    ma_pred = np.full(len(y_test), train_df["consumption"].tail(7).mean())

    # 2. Random Forest
    rf = RandomForestRegressor(n_estimators=80, random_state=42)
    rf.fit(X_train, y_train)
    rf_pred = rf.predict(X_test)

    # 3. Gradient Boosting
    gb = GradientBoostingRegressor(n_estimators=80, random_state=42)
    gb.fit(X_train, y_train)
    gb_pred = gb.predict(X_test)

    metrics = [
        {
            "model": "Moving Average (7d)",
            "mae": round(float(mean_absolute_error(y_test, ma_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_test, ma_pred)), 2),
            "wape": round(_wape(y_test, ma_pred), 2),
        },
        {
            "model": "Random Forest",
            "mae": round(float(mean_absolute_error(y_test, rf_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_test, rf_pred)), 2),
            "wape": round(_wape(y_test, rf_pred), 2),
        },
        {
            "model": "Gradient Boosting",
            "mae": round(float(mean_absolute_error(y_test, gb_pred)), 2),
            "rmse": round(float(root_mean_squared_error(y_test, gb_pred)), 2),
            "wape": round(_wape(y_test, gb_pred), 2),
        },
    ]

    # Future horizon prediction using Random Forest
    last_idx = int(df["day_idx"].iloc[-1])
    last_rolling = float(df["rolling_7"].iloc[-1])
    future_points = []
    cumulative_demand = 0.0
    shortage_date = None

    for step in range(1, horizon_days + 1):
        f_date = date.today() + timedelta(days=step)
        X_fut = pd.DataFrame(
            [
                {
                    "day_idx": last_idx + step,
                    "day_of_week": f_date.weekday(),
                    "is_weekend": 1 if f_date.weekday() >= 5 else 0,
                    "rolling_7": last_rolling,
                }
            ]
        )
        pred = float(rf.predict(X_fut)[0])
        cumulative_demand += pred
        if shortage_date is None and cumulative_demand >= current_stock:
            shortage_date = f_date.isoformat()

        future_points.append(
            {
                "date": f_date.isoformat(),
                "predicted": round(pred, 1),
                "lower_bound": round(max(0.0, pred * 0.88), 1),
                "upper_bound": round(pred * 1.12, 1),
            }
        )

    avg_daily = round(cumulative_demand / horizon_days, 1)
    return {
        "medicine_id": medicine_id,
        "facility_id": facility_id,
        "horizon_days": horizon_days,
        "predicted_daily": avg_daily,
        "predicted_weekly": round(avg_daily * 7, 1),
        "predicted_monthly": round(avg_daily * 30, 1),
        "potential_shortage_date": shortage_date,
        "model_metrics": metrics,
        "forecast_points": future_points,
    }
