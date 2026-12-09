from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/audit-logs", tags=["Audit Logs"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}


class AuditEventCreate(BaseModel):
    action: str = Field(min_length=2, max_length=160)
    affected_resource: str = Field(min_length=2, max_length=120)
    previous_value: str | None = None
    updated_value: str | None = None
    category: str = Field(min_length=2, max_length=60)
    status: str = Field(default="Recorded", max_length=40)


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


@router.get("")
def list_audit_logs(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("audit_logs")
        .select("id, user_id, user_identity, action, affected_resource, previous_value, updated_value, category, status, created_at")
        .eq("organization_id", ctx.organization_id)
        .order("created_at", desc=True)
        .execute()
        .data
        or []
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def append_audit_log(payload: AuditEventCreate, ctx: AuthContext = Depends(get_auth_context)):
    supabase = _require_db()
    res = (
        supabase.table("audit_logs")
        .insert(
            {
                "organization_id": ctx.organization_id,
                "user_id": ctx.user_id,
                "user_identity": ctx.email or ctx.user_id,
                "action": payload.action,
                "affected_resource": payload.affected_resource,
                "previous_value": payload.previous_value,
                "updated_value": payload.updated_value,
                "category": payload.category,
                "status": payload.status,
            }
        )
        .execute()
        .data
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to record audit event.")
    return res[0]
