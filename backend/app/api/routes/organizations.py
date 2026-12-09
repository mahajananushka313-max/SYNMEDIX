from fastapi import APIRouter, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.core.db import get_supabase_client
from app.core.security import verify_supabase_user

router = APIRouter(prefix="/v1/organizations", tags=["Organizations"])


class OnboardRequest(BaseModel):
    organization_name: str = Field(min_length=2, max_length=120)
    org_type: str = Field(min_length=2, max_length=80)
    hq_location: str = Field(min_length=2, max_length=120)
    full_name: str = Field(min_length=2, max_length=120)


@router.post("/onboard", status_code=status.HTTP_201_CREATED)
def onboard_organization(
    payload: OnboardRequest,
    authorization: str | None = Header(default=None),
):
    user_id, email = verify_supabase_user(authorization)
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured.",
        )

    try:
        result = supabase.rpc(
            "onboard_organization",
            {
                "p_user_id": user_id,
                "p_email": email,
                "p_full_name": payload.full_name.strip(),
                "p_org_name": payload.organization_name.strip(),
                "p_org_type": payload.org_type.strip(),
                "p_hq_location": payload.hq_location.strip(),
            },
        ).execute()
    except Exception as exc:
        msg = str(exc)
        if "already belongs to an active organization" in msg.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="User already belongs to an active organization.",
            ) from exc
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Organization onboarding failed.",
        ) from exc

    data = result.data or {}
    return {
        "organization_id": data.get("organization_id"),
        "organization_name": payload.organization_name.strip(),
        "role": data.get("role", "Organization Admin"),
    }
