from dataclasses import dataclass
from fastapi import Header, HTTPException, status
import jwt

from app.core.config import get_settings
from app.core.db import get_supabase_client

ALLOWED_ROLES = {
    "Super Admin",
    "Organization Admin",
    "Inventory Manager",
    "Healthcare Analyst",
    "Viewer",
    # Legacy aliases preserved for backward compatibility
    "System Administrator",
    "Hospital Administrator",
    "Procurement Officer",
}


@dataclass(frozen=True)
class AuthContext:
    user_id: str
    email: str
    organization_id: str
    role: str


def verify_supabase_user(authorization: str | None) -> tuple[str, str]:
    """Verify Bearer token via Supabase Auth and return (user_id, email)."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization Bearer token.",
        )
    token = authorization.removeprefix("Bearer ").strip()
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is not configured.",
        )
    try:
        user_resp = supabase.auth.get_user(token)
        user = getattr(user_resp, "user", None)
        if not user or not getattr(user, "id", None):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired authentication token.",
            )
        return str(user.id), str(getattr(user, "email", "") or "")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        ) from exc


def get_auth_context(
    authorization: str | None = Header(default=None),
    x_organization_id: str | None = Header(default=None),
) -> AuthContext:
    """Derive verified (user_id, email, organization_id, role) from Supabase Auth and organization_members."""
    user_id, email = verify_supabase_user(authorization)
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured.",
        )

    memberships = (
        supabase.table("organization_members")
        .select("organization_id, role, status")
        .eq("user_id", user_id)
        .eq("status", "Active")
        .execute()
        .data
        or []
    )

    if not memberships:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No active organization membership found for this user.",
        )

    if len(memberships) > 1:
        if not x_organization_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User belongs to multiple organizations; X-Organization-Id header is required.",
            )
        matched = next((m for m in memberships if m["organization_id"] == x_organization_id), None)
        if not matched:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not an active member of the requested organization.",
            )
        selected = matched
    else:
        selected = memberships[0]
        if x_organization_id and x_organization_id != selected["organization_id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cross-organization access denied.",
            )

    return AuthContext(
        user_id=user_id,
        email=email,
        organization_id=selected["organization_id"],
        role=selected["role"],
    )


def verify_bearer_token(authorization: str | None) -> dict | None:
    settings = get_settings()
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.removeprefix("Bearer ").strip()
    if not settings.supabase_jwt_secret:
        return None
    try:
        return jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        ) from exc


def require_role(allowed_roles: set[str]):
    def dependency(
        authorization: str | None = Header(default=None),
        x_user_role: str = Header(default="Super Admin"),
    ) -> str:
        claims = verify_bearer_token(authorization)
        role = (claims or {}).get("user_role") or x_user_role

        if role not in ALLOWED_ROLES:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or unrecognized user role.",
            )
        if role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{role}' is not permitted to perform this action.",
            )
        return role

    return dependency
