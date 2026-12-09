from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/procurement", tags=["Procurement"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer", "Procurement Officer"}
_CREATE_ROLES = {"Super Admin", "Organization Admin", "Procurement Officer"}
_APPROVE_ROLES = {"Super Admin", "Organization Admin"}


class ProcurementCreate(BaseModel):
    facility_id: str
    medicine_id: str
    supplier_id: str | None = None
    quantity: int = Field(gt=0)
    unit_cost: float | None = Field(default=None, ge=0)
    urgency: str = "Moderate"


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
def list_orders(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("purchase_orders")
        .select("*, purchase_order_items(*)")
        .eq("organization_id", ctx.organization_id)
        .order("created_at", desc=True)
        .execute()
        .data
        or []
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(payload: ProcurementCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to create purchase orders.")
    supabase = _require_db()
    _verify_ownership(supabase, "facilities", payload.facility_id, ctx.organization_id, "Facility")
    _verify_ownership(supabase, "medicines", payload.medicine_id, ctx.organization_id, "Medicine")
    if payload.supplier_id:
        _verify_ownership(supabase, "suppliers", payload.supplier_id, ctx.organization_id, "Supplier")

    po_res = (
        supabase.table("purchase_orders")
        .insert(
            {
                "organization_id": ctx.organization_id,
                "facility_id": payload.facility_id,
                "supplier_id": payload.supplier_id,
                "status": "Draft",
                "urgency": payload.urgency,
                "created_by": ctx.user_id,
            }
        )
        .execute()
        .data
    )
    if not po_res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create purchase order.")
    po = po_res[0]

    supabase.table("purchase_order_items").insert(
        {
            "purchase_order_id": po["id"],
            "medicine_id": payload.medicine_id,
            "quantity": payload.quantity,
            "unit_cost": payload.unit_cost,
        }
    ).execute()

    return po


@router.get("/{order_id}")
def get_order(order_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    rows = (
        supabase.table("purchase_orders")
        .select("*, purchase_order_items(*)")
        .eq("id", order_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Purchase order not found.")
    return rows[0]


@router.put("/{order_id}")
def update_order(order_id: str, payload: ProcurementCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    res = (
        supabase.table("purchase_orders")
        .update({"urgency": payload.urgency})
        .eq("id", order_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Purchase order not found.")
    return res[0]


@router.post("/{order_id}/approve")
def approve_order(order_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _APPROVE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can approve purchase orders.")
    supabase = _require_db()
    rows = (
        supabase.table("purchase_orders")
        .select("id, status")
        .eq("id", order_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Purchase order not found.")
    if rows[0]["status"] != "Draft":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only Draft purchase orders can be approved.")

    res = (
        supabase.table("purchase_orders")
        .update({"status": "Approved", "approved_by": ctx.user_id})
        .eq("id", order_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    return res[0]
