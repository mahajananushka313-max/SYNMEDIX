from fastapi import HTTPException, status
from supabase import Client, create_client

from app.core.config import get_settings


def get_supabase_client() -> Client | None:
    """Return an initialized Supabase client, or None in development when unconfigured."""
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_key:
        if settings.app_env.lower() == "production":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Database configuration is missing in production.",
            )
        return None

    try:
        return create_client(settings.supabase_url, settings.supabase_key)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to initialize database connection.",
        ) from exc
