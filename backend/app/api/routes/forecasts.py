from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context
from app.services.forecasting import run_demand_forecast

router = APIRouter(prefix="/v1/forecasts", tags=["Forecasting"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


def _verify_ownership(supabase, table: str, record_id: str, org_id: str, label: str) -> None:
    rows = (
        supabase.table(table)
        .select("id")
        .eq("id", record_id)
        .eq("organization_id", org_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found in organization.")


@router.get("")
def get_forecast(
    medicine_id: str = Query(...),
    facility_id: str = Query(...),
    horizon_days: int = Query(30, ge=7, le=90),
    ctx: AuthContext = Depends(get_auth_context),
):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()

    _verify_ownership(supabase, "medicines", medicine_id, ctx.organization_id, "Medicine")
    _verify_ownership(supabase, "facilities", facility_id, ctx.organization_id, "Facility")

    batches = (
        supabase.table("batches")
        .select("available_quantity, batch_status")
        .eq("organization_id", ctx.organization_id)
        .eq("medicine_id", medicine_id)
        .eq("facility_id", facility_id)
        .in_("batch_status", ["Active", "Expiring Soon"])
        .execute()
        .data
        or []
    )
    verified_stock = sum(int(b.get("available_quantity", 0)) for b in batches)

    ledger_rows = (
        supabase.table("stock_ledger")
        .select("quantity, created_at")
        .eq("organization_id", ctx.organization_id)
        .eq("medicine_id", medicine_id)
        .eq("facility_id", facility_id)
        .eq("movement_type", "ISSUED")
        .execute()
        .data
        or []
    )

    if len(ledger_rows) < 7:
        return {
            "status": "insufficient_data",
            "message": f"At least 7 historical consumption records are required (found {len(ledger_rows)}).",
            "organization_id": ctx.organization_id,
            "medicine_id": medicine_id,
            "facility_id": facility_id,
            "verified_stock": verified_stock,
        }

    result = run_demand_forecast(
        medicine_id=medicine_id,
        facility_id=facility_id,
        horizon_days=horizon_days,
        current_stock=verified_stock,
    )
    return {
        "status": "ok",
        "organization_id": ctx.organization_id,
        "verified_stock": verified_stock,
        "historical_records_count": len(ledger_rows),
        **result,
    }
