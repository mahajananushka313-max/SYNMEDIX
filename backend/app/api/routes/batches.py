from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/batches", tags=["Batches"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}
_WRITE_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager"}


class BatchCreate(BaseModel):
    batch_number: str = Field(min_length=2, max_length=40)
    medicine_id: str
    facility_id: str
    supplier_id: str | None = None
    mfg_date: str
    expiry_date: str
    available_quantity: int = Field(ge=0)
    batch_status: str = "Active"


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
def list_batches(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("batches")
        .select("*")
        .eq("organization_id", ctx.organization_id)
        .order("expiry_date", desc=False)
        .execute()
        .data
        or []
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_batch(payload: BatchCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to create batches.")
    if payload.expiry_date <= payload.mfg_date:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Expiry date must be after manufacturing date.")

    supabase = _require_db()
    _verify_ownership(supabase, "medicines", payload.medicine_id, ctx.organization_id, "Medicine")
    _verify_ownership(supabase, "facilities", payload.facility_id, ctx.organization_id, "Facility")
    if payload.supplier_id:
        _verify_ownership(supabase, "suppliers", payload.supplier_id, ctx.organization_id, "Supplier")

    row = {
        "organization_id": ctx.organization_id,
        "batch_number": payload.batch_number,
        "medicine_id": payload.medicine_id,
        "facility_id": payload.facility_id,
        "supplier_id": payload.supplier_id,
        "mfg_date": payload.mfg_date,
        "expiry_date": payload.expiry_date,
        "received_quantity": payload.available_quantity,
        "available_quantity": payload.available_quantity,
        "batch_status": payload.batch_status,
    }
    res = supabase.table("batches").insert(row).execute().data
    if not res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create batch.")
    batch = res[0]

    if payload.available_quantity > 0:
        supabase.table("stock_ledger").insert(
            {
                "organization_id": ctx.organization_id,
                "medicine_id": payload.medicine_id,
                "batch_id": batch["id"],
                "facility_id": payload.facility_id,
                "quantity": payload.available_quantity,
                "movement_type": "RECEIVED",
                "user_id": ctx.user_id,
                "note": f"Initial batch registration {payload.batch_number}",
            }
        ).execute()

    return batch


@router.get("/{batch_id}")
def get_batch(batch_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    res = (
        supabase.table("batches")
        .select("*")
        .eq("id", batch_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Batch not found.")
    return res[0]


@router.put("/{batch_id}")
def update_batch(batch_id: str, payload: BatchCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    res = (
        supabase.table("batches")
        .update({"available_quantity": payload.available_quantity, "batch_status": payload.batch_status})
        .eq("id", batch_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Batch not found.")
    return res[0]
