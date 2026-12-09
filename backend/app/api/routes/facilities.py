from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/facilities", tags=["Facilities"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}
_WRITE_ROLES = {"Super Admin", "Organization Admin"}


class FacilityCreate(BaseModel):
    code: str = Field(min_length=2, max_length=32)
    name: str = Field(min_length=2, max_length=120)
    facility_type: str = Field(min_length=2, max_length=80)
    city: str = Field(min_length=1, max_length=80)
    address: str = Field(min_length=1, max_length=200)
    lat: float
    lng: float
    contact: str | None = None
    storage_capacity: int = Field(gt=0)


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured.",
        )
    return supabase


@router.get("")
def list_facilities(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("facilities")
        .select("*")
        .eq("organization_id", ctx.organization_id)
        .order("created_at", desc=True)
        .execute()
        .data
        or []
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_facility(payload: FacilityCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can create facilities.")
    supabase = _require_db()
    row = {
        "organization_id": ctx.organization_id,
        **payload.model_dump(),
    }
    res = supabase.table("facilities").insert(row).execute().data
    if not res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create facility.")
    return res[0]


@router.get("/{facility_id}")
def get_facility(facility_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    res = (
        supabase.table("facilities")
        .select("*")
        .eq("id", facility_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Facility not found.")
    return res[0]


@router.put("/{facility_id}")
def update_facility(facility_id: str, payload: FacilityCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can update facilities.")
    supabase = _require_db()
    res = (
        supabase.table("facilities")
        .update(payload.model_dump())
        .eq("id", facility_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Facility not found.")
    return res[0]


@router.delete("/{facility_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_facility(facility_id: str, ctx: AuthContext = Depends(get_auth_context)) -> None:
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can deactivate facilities.")
    supabase = _require_db()
    res = (
        supabase.table("facilities")
        .update({"active": False})
        .eq("id", facility_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Facility not found.")
