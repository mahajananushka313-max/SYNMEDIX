from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import AuthContext, get_auth_context

router = APIRouter(prefix="/v1", tags=["Medicines & Inventory"])

_READ_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"}
_WRITE_ROLES = {"Super Admin", "Organization Admin", "Inventory Manager"}


class MedicineCreate(BaseModel):
    medicine_code: str = Field(min_length=2, max_length=32)
    name: str = Field(min_length=2, max_length=120)
    generic_name: str = Field(min_length=2, max_length=120)
    category: str = Field(min_length=2, max_length=80)
    manufacturer: str | None = None
    unit_of_measure: str = "units"
    storage_requirements: str = "Room Temp"
    description: str | None = None


class StockIssueRequest(BaseModel):
    facility_id: str
    medicine_id: str
    quantity: int = Field(gt=0)
    note: str = ""


class StockReceiveRequest(BaseModel):
    batch_id: str
    quantity: int = Field(gt=0)
    note: str = ""


def _require_db():
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Database service is not configured.")
    return supabase


@router.get("/medicines")
def list_medicines(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    return (
        supabase.table("medicines")
        .select("*")
        .eq("organization_id", ctx.organization_id)
        .order("name")
        .execute()
        .data
        or []
    )


@router.post("/medicines", status_code=status.HTTP_201_CREATED)
def create_medicine(payload: MedicineCreate, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to create medicines.")
    supabase = _require_db()
    row = {"organization_id": ctx.organization_id, **payload.model_dump()}
    res = supabase.table("medicines").insert(row).execute().data
    if not res:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create medicine.")
    return res[0]


@router.get("/inventory")
def list_inventory(ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _READ_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    supabase = _require_db()
    batches = (
        supabase.table("batches")
        .select("facility_id, medicine_id, available_quantity, batch_status")
        .eq("organization_id", ctx.organization_id)
        .in_("batch_status", ["Active", "Expiring Soon"])
        .execute()
        .data
        or []
    )
    grouped: dict[tuple[str, str], int] = {}
    for b in batches:
        key = (b["facility_id"], b["medicine_id"])
        grouped[key] = grouped.get(key, 0) + int(b.get("available_quantity", 0))

    return [
        {"facility_id": fac_id, "medicine_id": med_id, "available_quantity": qty}
        for (fac_id, med_id), qty in grouped.items()
    ]


@router.post("/inventory/issue")
def issue_stock_fefo(payload: StockIssueRequest, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to issue stock.")
    supabase = _require_db()

    # FEFO: earliest expiry_date first
    batches = (
        supabase.table("batches")
        .select("id, available_quantity, expiry_date")
        .eq("organization_id", ctx.organization_id)
        .eq("facility_id", payload.facility_id)
        .eq("medicine_id", payload.medicine_id)
        .in_("batch_status", ["Active", "Expiring Soon"])
        .gt("available_quantity", 0)
        .order("expiry_date", desc=False)
        .execute()
        .data
        or []
    )

    total_available = sum(int(b["available_quantity"]) for b in batches)
    if total_available < payload.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient stock ({total_available} available); negative inventory is not permitted.",
        )

    remaining = payload.quantity
    movements = []
    for batch in batches:
        if remaining <= 0:
            break
        take = min(int(batch["available_quantity"]), remaining)
        new_qty = int(batch["available_quantity"]) - take
        new_status = "Depleted" if new_qty == 0 else "Active"

        supabase.table("batches").update(
            {"available_quantity": new_qty, "batch_status": new_status}
        ).eq("id", batch["id"]).eq("organization_id", ctx.organization_id).execute()

        supabase.table("stock_ledger").insert(
            {
                "organization_id": ctx.organization_id,
                "medicine_id": payload.medicine_id,
                "batch_id": batch["id"],
                "facility_id": payload.facility_id,
                "quantity": -take,
                "movement_type": "ISSUED",
                "user_id": ctx.user_id,
                "note": payload.note or "FEFO stock issue",
            }
        ).execute()

        movements.append({"batch_id": batch["id"], "issued": take, "remaining_in_batch": new_qty})
        remaining -= take

    return {"issued_total": payload.quantity, "movements": movements}


@router.post("/inventory/receive")
def receive_stock(payload: StockReceiveRequest, ctx: AuthContext = Depends(get_auth_context)):
    if ctx.role not in _WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions to receive stock.")
    supabase = _require_db()

    rows = (
        supabase.table("batches")
        .select("id, medicine_id, facility_id, available_quantity")
        .eq("id", payload.batch_id)
        .eq("organization_id", ctx.organization_id)
        .execute()
        .data
        or []
    )
    if not rows:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Batch not found in organization.")

    batch = rows[0]
    new_qty = int(batch["available_quantity"]) + payload.quantity
    supabase.table("batches").update({"available_quantity": new_qty, "batch_status": "Active"}).eq(
        "id", batch["id"]
    ).eq("organization_id", ctx.organization_id).execute()

    supabase.table("stock_ledger").insert(
        {
            "organization_id": ctx.organization_id,
            "medicine_id": batch["medicine_id"],
            "batch_id": batch["id"],
            "facility_id": batch["facility_id"],
            "quantity": payload.quantity,
            "movement_type": "RECEIVED",
            "user_id": ctx.user_id,
            "note": payload.note or "Incoming stock received",
        }
    ).execute()

    return {"batch_id": batch["id"], "available_quantity": new_qty}
