import time
from fastapi import HTTPException, status
from openai import OpenAI

from app.core.config import get_settings
from app.services.forecasting import run_demand_forecast

# Simple in-memory rate limit: max 20 requests per hour per role
_RATE_LIMIT_WINDOW_SEC = 3600
_RATE_LIMIT_MAX = 20
_REQUEST_TIMESTAMPS: dict[str, list[float]] = {}


def _check_rate_limit(key: str) -> None:
    now = time.time()
    recent = [t for t in _REQUEST_TIMESTAMPS.get(key, []) if now - t < _RATE_LIMIT_WINDOW_SEC]
    if len(recent) >= _RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="AI explanation rate limit exceeded. Please try again later.",
        )
    recent.append(now)
    _REQUEST_TIMESTAMPS[key] = recent


def generate_supply_chain_explanation(
    medicine_id: str,
    facility_id: str,
    current_stock: int,
    horizon_days: int,
    user_role: str,
    question: str | None = None,
) -> dict:
    _check_rate_limit(user_role)
    settings = get_settings()

    # Always compute actual numerical forecast from the existing Scikit-learn service
    forecast_data = run_demand_forecast(
        medicine_id=medicine_id,
        facility_id=facility_id,
        horizon_days=horizon_days,
        current_stock=current_stock,
    )

    if not settings.openai_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OPENAI_API_KEY is not configured on the backend.",
        )

    client = OpenAI(api_key=settings.openai_api_key)
    system_prompt = (
        "You are SYNMEDIX AI, a healthcare supply-chain intelligence assistant. "
        "Explain ONLY the provided numerical forecast and inventory data. "
        "Never fabricate inventory numbers, dates, or confidence scores. "
        "Clearly separate observed data from recommended actions requiring human approval."
    )
    user_prompt = (
        f"Actual Backend Forecast Data:\n"
        f"- Medicine: {medicine_id}, Facility: {facility_id}\n"
        f"- Current Stock: {current_stock} units, Horizon: {horizon_days} days\n"
        f"- Predicted Daily: {forecast_data['predicted_daily']}, Weekly: {forecast_data['predicted_weekly']}, Monthly: {forecast_data['predicted_monthly']}\n"
        f"- Potential Shortage Date: {forecast_data['potential_shortage_date']}\n"
        f"- Held-out Model Metrics: {forecast_data['model_metrics']}\n"
        f"User Question: {question or 'Summarize shortage risk, demand variation, and recommended next steps.'}"
    )

    try:
        completion = client.chat.completions.create(
            model=settings.openai_model,
            temperature=0.2,
            max_tokens=350,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        ai_text = completion.choices[0].message.content or ""
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"OpenAI service error: {str(exc)}",
        ) from exc

    return {
        "actual_data": {
            "medicine_id": medicine_id,
            "facility_id": facility_id,
            "current_stock": current_stock,
            "predicted_daily": forecast_data["predicted_daily"],
            "potential_shortage_date": forecast_data["potential_shortage_date"],
            "model_metrics": forecast_data["model_metrics"],
        },
        "ai_explanation": ai_text,
        "model_used": settings.openai_model,
        "requires_human_approval": True,
    }
