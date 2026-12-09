from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/settings", tags=["Settings"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}
_WRITE_ROLES = {"Super Admin", "Organization Admin"}


class SettingsPayload(BaseModel):
    critical_days_threshold: int = Field(default=5, ge=1, le=30)
    high_days_threshold: int = Field(default=10, ge=2, le=60)
    min_destination_shelf_life_days: int = Field(default=14, ge=1, le=90)
    require_two_person_transfer_approval: bool = True
    primary_model: str = "RandomForestRegressor"
    forecast_horizon_days: int = Field(default=30, ge=7, le=90)
    demand_sensitivity: str = "Balanced"
    show_confidence: bool = True
    require_human_approval: bool = True


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


@router.get("")
def get_settings_state(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()

    org_rows = (
        supabase.table("organization_settings")
        .select("critical_days_threshold, high_days_threshold, min_destination_shelf_life_days, require_two_person_transfer_approval")
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    ai_rows = (
        supabase.table("ai_configuration")
        .select("primary_model, forecast_horizon_days, demand_sensitivity, show_confidence, require_human_approval")
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )

    return {
        "organization_id": ctx.organization_id,
        "organization_settings": org_rows[0] if org_rows else {},
        "ai_configuration": ai_rows[0] if ai_rows else {},
    }


@router.put("")
def update_settings_state(payload: SettingsPayload, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can modify settings.")
    supabase = _require_db()

    supabase.table("organization_settings").upsert(
        {
            "organization_id": ctx.organization_id,
            "critical_days_threshold": payload.critical_days_threshold,
            "high_days_threshold": payload.high_days_threshold,
            "min_destination_shelf_life_days": payload.min_destination_shelf_life_days,
            "require_two_person_transfer_approval": payload.require_two_person_transfer_approval,
        }
    ).execute()

    supabase.table("ai_configuration").upsert(
        {
            "organization_id": ctx.organization_id,
            "primary_model": payload.primary_model,
            "forecast_horizon_days": payload.forecast_horizon_days,
            "demand_sensitivity": payload.demand_sensitivity,
            "show_confidence": payload.show_confidence,
            "require_human_approval": payload.require_human_approval,
        }
    ).execute()

    return {"status": "updated", "organization_id": ctx.organization_id}
