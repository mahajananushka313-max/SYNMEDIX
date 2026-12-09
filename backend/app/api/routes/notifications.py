from fastapi import APIRouter, Depends, HTTPException, status

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/notifications", tags=["Notifications"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


@router.get("")
def list_notifications(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("notification_preferences")
        .select("id, organization_id, user_id, frequency, quiet_hours_start, quiet_hours_end, enabled_rules, updated_at")
        .eq("organization_id", ctx.organization_id)
        .eq("user_id", ctx.user_id)
        .execute()
        .data
        or []
    )


@router.post("/{notification_id}/read")
def mark_notification_read(notification_id: str, ctx: AuthContext = Depends(get_auth_context)):
    supabase = _require_db()
    rows = (
        supabase.table("notification_preferences")
        .select("id")
        .eq("id", notification_id)
        .eq("organization_id", ctx.organization_id)
        .eq("user_id", ctx.user_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification record not found.")
    return {"status": "ok", "id": notification_id}
