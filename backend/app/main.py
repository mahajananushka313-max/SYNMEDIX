from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.audit import router as audit_router
from app.api.routes.batches import router as batches_router
from app.api.routes.facilities import router as facilities_router
from app.api.routes.forecasts import router as forecasts_router
from app.api.routes.health import router as health_router
from app.api.routes.intelligence import router as intelligence_router
from app.api.routes.inventory import router as inventory_router
from app.api.routes.notifications import router as notifications_router
from app.api.routes.organizations import router as organizations_router
from app.api.routes.procurement import router as procurement_router
from app.api.routes.settings import router as settings_router
from app.api.routes.transfers import router as transfers_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="AI-powered healthcare supply chain intelligence platform API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(facilities_router, prefix="/api")
app.include_router(inventory_router, prefix="/api")
app.include_router(batches_router, prefix="/api")
app.include_router(transfers_router, prefix="/api")
app.include_router(procurement_router, prefix="/api")
app.include_router(forecasts_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(audit_router, prefix="/api")
app.include_router(notifications_router, prefix="/api")
app.include_router(intelligence_router, prefix="/api")
app.include_router(organizations_router, prefix="/api")
