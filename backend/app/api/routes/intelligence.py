from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.security import AuthContext, get_auth_context, require_role
from app.services.ai_explainer import generate_supply_chain_explanation
from app.services.gemini_service import explain_with_gemini, test_gemini_connection

router = APIRouter(prefix="/v1/intelligence", tags=["AI Intelligence"])


class ExplainRequest(BaseModel):
    medicine_id: str = Field(default="MED-001", min_length=2, max_length=32)
    facility_id: str = Field(default="FAC-102", min_length=2, max_length=32)
    current_stock: int = Field(default=180, ge=0)
    horizon_days: int = Field(default=30, ge=7, le=90)
    question: str | None = Field(default=None, max_length=300)


@router.post("/explain")
def explain_supply_chain(
    payload: ExplainRequest,
    role: str = Depends(
        require_role({"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"})
    ),
):
    return generate_supply_chain_explanation(
        medicine_id=payload.medicine_id,
        facility_id=payload.facility_id,
        current_stock=payload.current_stock,
        horizon_days=payload.horizon_days,
        user_role=role,
        question=payload.question,
    )


@router.post("/gemini/explain")
def explain_with_gemini_endpoint(
    payload: ExplainRequest,
    ctx: AuthContext = Depends(get_auth_context),
):
    return explain_with_gemini(
        medicine_id=payload.medicine_id,
        facility_id=payload.facility_id,
        current_stock=payload.current_stock,
        horizon_days=payload.horizon_days,
        organization_id=ctx.organization_id,
        question=payload.question,
    )


@router.get("/gemini/health")
def gemini_health_endpoint(
    _role: str = Depends(
        require_role({"Super Admin", "Organization Admin", "Inventory Manager", "Healthcare Analyst", "Viewer"})
    ),
):
    return test_gemini_connection()
