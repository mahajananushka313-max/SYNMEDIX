from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1/transfers", tags=["Transfers"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}
_CREATE_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager"}
_APPROVE_ROLES = {"Super Admin", "Organization Admin"}


class TransferCreate(BaseModel):
    medicine_id: str
    batch_id: str
    source_facility_id: str
    dest_facility_id: str
    quantity: int = Field(gt=0)


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


def _verify_ownership(supabase, table: str, record_id: str, org_id: str, label: str) -> dict:
    rows = (
        supabase.table(table)
        .select("*")
        .eq("id", record_id)
        .eq("organization_id", org_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found in organization.")
    return rows[0]


@router.get("")
def list_transfers(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("transfer_proposals")
        .select("*")
        .eq("organization_id", ctx.organization_id)
        .order("created_at", desc=True)
        .execute()
        .data
        or []
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_transfer(payload: TransferCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to create transfers.")
    if payload.source_facility_id == payload.dest_facility_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Source and destination facilities must differ.")

    supabase = _require_db()
    _verify_ownership(supabase, "facilities", payload.source_facility_id, ctx.organization_id, "Source facility")
    _verify_ownership(supabase, "facilities", payload.dest_facility_id, ctx.organization_id, "Destination facility")
    _verify_ownership(supabase, "medicines", payload.medicine_id, ctx.organization_id, "Medicine")
    batch = _verify_ownership(supabase, "batches", payload.batch_id, ctx.organization_id, "Batch")

    if int(batch.get("available_quantity", 0)) < payload.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient available quantity in selected batch.",
        )

    res = (
        supabase.table("transfer_proposals")
        .insert(
            {
                "organization_id": ctx.organization_id,
                "medicine_id": payload.medicine_id,
                "batch_id": payload.batch_id,
                "source_facility_id": payload.source_facility_id,
                "dest_facility_id": payload.dest_facility_id,
                "quantity": payload.quantity,
                "status": "Pending approval",
                "requested_by": ctx.user_id,
            }
        )
        .execute()
        .data
    )
    if not res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create transfer proposal.")
    return res[0]


@router.post("/{transfer_id}/approve")
def approve_transfer(transfer_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _APPROVE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can approve transfers.")
    supabase = _require_db()
    trf = _verify_ownership(supabase, "transfer_proposals", transfer_id, ctx.organization_id, "Transfer")
    if trf["status"] != "Pending approval":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only Pending approval transfers can be approved.")
    res = (
        supabase.table("transfer_proposals")
        .update({"status": "Approved", "approved_by": ctx.user_id})
        .eq("id", transfer_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    return res[0]


@router.post("/{transfer_id}/reject")
def reject_transfer(transfer_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _APPROVE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only administrators can reject transfers.")
    supabase = _require_db()
    trf = _verify_ownership(supabase, "transfer_proposals", transfer_id, ctx.organization_id, "Transfer")
    if trf["status"] != "Pending approval":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only Pending approval transfers can be rejected.")
    res = (
        supabase.table("transfer_proposals")
        .update({"status": "Rejected", "approved_by": ctx.user_id})
        .eq("id", transfer_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    return res[0]


@router.post("/{transfer_id}/complete")
def complete_transfer(transfer_id: str, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _CREATE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to complete transfers.")
    supabase = _require_db()
    trf = _verify_ownership(supabase, "transfer_proposals", transfer_id, ctx.organization_id, "Transfer")
    if trf["status"] != "Approved":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Transfer cannot be completed from status '{trf['status']}'.",
        )

    batch = _verify_ownership(supabase, "batches", trf["batch_id"], ctx.organization_id, "Batch")
    qty = int(trf["quantity"])
    if int(batch.get("available_quantity", 0)) < qty:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient batch stock to complete transfer.")

    new_qty = int(batch["available_quantity"]) - qty
    supabase.table("batches").update({"available_quantity": new_qty}).eq("id", batch["id"]).eq(
        "organization_id", ctx.organization_id
    ).execute()

    supabase.table("stock_ledger").insert(
        {
            "organization_id": ctx.organization_id,
            "medicine_id": trf["medicine_id"],
            "batch_id": trf["batch_id"],
            "facility_id": trf["source_facility_id"],
            "quantity": -qty,
            "movement_type": "TRANSFERRED",
            "user_id": ctx.user_id,
            "reference_transaction": transfer_id,
            "note": f"Transferred to facility {trf['dest_facility_id']}",
        }
    ).execute()

    res = (
        supabase.table("transfer_proposals")
        .update({"status": "Completed"})
        .eq("id", transfer_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    return res[0]
