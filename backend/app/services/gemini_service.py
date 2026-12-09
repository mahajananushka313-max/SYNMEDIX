from datetime import datetime, timezone
from fastapi import HTTPException, status
from google import genai

from app.core.config import get_settings
from app.core.db import get_supabase_client
from app.services.forecasting import run_demand_forecast

_LAST_SUCCESSFUL_TEST: str | None = None


def _get_client() -> genai.Client:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the backend.",
        )
    return genai.Client(api_key=settings.gemini_api_key)


def explain_with_gemini(
    medicine_id: str,
    facility_id: str,
    current_stock: int,
    horizon_days: int,
    organization_id: str,
    topic: str = "shortage",
    question: str | None = None,
) -> dict:
    if not medicine_id or not facility_id:
        return {
            "status": "insufficient_data",
            "message": "Medicine ID and Facility ID are required to generate a grounded explanation.",
            "requires_human_approval": True,
        }

    settings = get_settings()
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured.",
        )

    # 1. Persistent Inventory from batches (organization-scoped)
    batch_rows = (
        supabase.table("batches")
        .select("available_quantity, supplier_id, batch_status")
        .eq("organization_id", organization_id)
        .eq("medicine_id", medicine_id)
        .eq("facility_id", facility_id)
        .in_("batch_status", ["Active", "Expiring Soon"])
        .execute()
        .data
        or []
    )
    verified_stock = sum(int(r.get("available_quantity", 0)) for r in batch_rows) if batch_rows else current_stock

    # 2. Supplier Lead Time from suppliers
    supplier_ids = list({r["supplier_id"] for r in batch_rows if r.get("supplier_id")})
    lead_time_days: int | None = None
    if supplier_ids:
        sup_rows = (
            supabase.table("suppliers")
            .select("name, lead_time_days")
            .in_("id", supplier_ids)
            .execute()
            .data
            or []
        )
        lead_times = [int(s["lead_time_days"]) for s in sup_rows if s.get("lead_time_days") is not None]
        if lead_times:
            lead_time_days = max(lead_times)

    # 3. Outstanding Purchase Orders (organization-scoped)
    po_rows = (
        supabase.table("purchase_orders")
        .select("id, status, purchase_order_items(medicine_id, quantity)")
        .eq("organization_id", organization_id)
        .eq("facility_id", facility_id)
        .in_("status", ["Draft", "Approved", "Ordered"])
        .execute()
        .data
        or []
    )
    outstanding_pos = []
    for po in po_rows:
        for item in po.get("purchase_order_items") or []:
            if item.get("medicine_id") == medicine_id:
                outstanding_pos.append(
                    {"id": po["id"], "quantity": item["quantity"], "status": po["status"]}
                )

    # 4. Active / Pending Transfers (organization-scoped)
    trf_rows = (
        supabase.table("transfer_proposals")
        .select("id, quantity, status, source_facility_id, dest_facility_id")
        .eq("organization_id", organization_id)
        .eq("medicine_id", medicine_id)
        .in_("status", ["Draft", "Pending approval", "Approved", "In transit"])
        .execute()
        .data
        or []
    )
    active_transfers = [
        t
        for t in trf_rows
        if t.get("source_facility_id") == facility_id or t.get("dest_facility_id") == facility_id
    ]

    forecast_data = run_demand_forecast(
        medicine_id=medicine_id,
        facility_id=facility_id,
        horizon_days=horizon_days,
        current_stock=verified_stock,
    )
    predicted_daily = forecast_data["predicted_daily"]
    stock_coverage_days = round(verified_stock / max(0.1, predicted_daily), 1)

    client = _get_client()
    prompt = (
        "You are SYNMEDIX AI, a healthcare supply-chain intelligence assistant. "
        "Explain ONLY the provided verified backend data. Never invent inventory numbers, lead times, dates, or confidence scores. "
        "Clearly distinguish actual data, calculated predictions, and recommended actions requiring human approval.\n\n"
        f"Topic: {topic}\n"
        f"Actual Data:\n"
        f"- Medicine: {medicine_id}, Facility: {facility_id}\n"
        f"- Verified Stock: {verified_stock} units\n"
        f"- Replenishment Lead Time (days): {lead_time_days if lead_time_days is not None else 'Not configured in backend'}\n"
        f"- Outstanding Purchase Orders: {outstanding_pos if outstanding_pos else 'None'}\n"
        f"- Active/Pending Transfers: {active_transfers if active_transfers else 'None'}\n"
        f"Calculated Predictions:\n"
        f"- Stock Coverage: {stock_coverage_days} days\n"
        f"- Predicted Daily: {predicted_daily}, Weekly: {forecast_data['predicted_weekly']}, Monthly: {forecast_data['predicted_monthly']}\n"
        f"- Potential Shortage Date: {forecast_data['potential_shortage_date']}\n"
        f"- Held-out Model Metrics: {forecast_data['model_metrics']}\n"
        f"User Question: {question or 'Provide a concise operational explanation and next steps.'}"
    )

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
        )
        ai_text = response.text or ""
    except Exception as exc:
        msg = str(exc).lower()
        if "quota" in msg or "429" in msg or "rate" in msg:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Gemini API quota or rate limit exceeded.",
            ) from exc
        if "api_key" in msg or "401" in msg or "403" in msg or "invalid" in msg:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Gemini API key or unauthorized request.",
            ) from exc
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini service error: {str(exc)}",
        ) from exc

    return {
        "provider": "Google Gemini",
        "model_used": settings.gemini_model,
        "actual_data": {
            "medicine_id": medicine_id,
            "facility_id": facility_id,
            "verified_stock": verified_stock,
            "lead_time_days": lead_time_days,
            "outstanding_purchase_orders": outstanding_pos,
            "active_transfers": active_transfers,
        },
        "calculated_predictions": {
            "stock_coverage_days": stock_coverage_days,
            "predicted_daily": predicted_daily,
            "predicted_weekly": forecast_data["predicted_weekly"],
            "predicted_monthly": forecast_data["predicted_monthly"],
            "potential_shortage_date": forecast_data["potential_shortage_date"],
            "model_metrics": forecast_data["model_metrics"],
        },
        "ai_explanation": ai_text,
        "requires_human_approval": True,
    }


def test_gemini_connection() -> dict:
    global _LAST_SUCCESSFUL_TEST
    settings = get_settings()
    if not settings.gemini_api_key:
        return {
            "provider": "Google Gemini",
            "model": settings.gemini_model,
            "status": "Not Configured",
            "last_tested": _LAST_SUCCESSFUL_TEST,
        }

    try:
        client = _get_client()
        client.models.generate_content(
            model=settings.gemini_model,
            contents="Reply with OK.",
        )
        _LAST_SUCCESSFUL_TEST = datetime.now(timezone.utc).isoformat()
        return {
            "provider": "Google Gemini",
            "model": settings.gemini_model,
            "status": "Connected",
            "last_tested": _LAST_SUCCESSFUL_TEST,
        }
    except Exception as exc:
        return {
            "provider": "Google Gemini",
            "model": settings.gemini_model,
            "status": f"Error: {str(exc)}",
            "last_tested": _LAST_SUCCESSFUL_TEST,
        }
