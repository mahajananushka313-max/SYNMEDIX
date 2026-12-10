# SYNMEDIX System Architecture

## Overview

SYNMEDIX is a multi-tenant, AI-powered healthcare supply-chain intelligence platform. It connects healthcare facilities within an organization to predict medicine stockouts, monitor batch expiry risks, coordinate inter-facility surplus redistribution, and streamline procurement.

---

## Architecture Diagram

```mermaid
flowchart LR
    User["Healthcare User (Browser)"] --> FE["Frontend (React + TypeScript + Vite)"]
    FE -->|HTTPS / REST + Bearer JWT| API["Backend API (FastAPI)"]
    FE -->|Auth Session| SupaAuth["Supabase Auth"]

    subgraph Backend["FastAPI Backend (backend/app)"]
        API --> Sec["Security & Tenant Isolation\n(get_auth_context / X-Organization-Id)"]
        Sec --> Routes["API Routes\n(/facilities, /inventory, /batches,\n/transfers, /procurement, /forecasts,\n/intelligence, /settings, /audit, /notifications)"]
        Routes --> Services["Domain & AI Services\n(forecasting.py, ai_explainer.py,\ngemini_service.py)"]
    end

    Routes -->|Service / User Context| DB["Supabase PostgreSQL\n(15 Tables + RLS Policies)"]
    Services -->|Optional AI Inference| LLM["Gemini / OpenAI APIs"]
```

---

## 1. Frontend (`frontend/`)

- **Stack**: React 18, TypeScript, Vite, React Router v6, Recharts, Leaflet, Lucide React
- **Key Directories**:
  - `src/types/`: Domain TypeScript interfaces (`Facility`, `MedicineBatch`, `ShortageForecast`, `RedistributionMatch`, etc.)
  - `src/services/`: Typed API client (`api.ts`) and domain service wrappers (`authService`, `facilityService`, `inventoryService`, `forecastService`, `procurementService`, `redistributionService`, `expiryService`, `stockoutService`)
  - `src/pages/`: Command Center (`OverviewPage`), `InventoryPage`, `BatchesPage`, `ForecastingPage`, `StockoutIntelligencePage`, `ExpiryIntelligencePage`, `RedistributionPage`, `TransfersPage`, `ProcurementPage`, `FacilitiesPage`, `IntelligenceCentrePage`, `ReportsPage`, `SettingsPage`, `LoginPage`
  - `src/components/`: Reusable UI primitives (`components/ui/`), layout shell (`AppShell`, `GlobalSearchModal`, `NotificationsMenu`), dashboard charts/maps, and domain modals

---

## 2. Backend (`backend/`)

- **Stack**: Python 3.12, FastAPI, Pydantic / Pydantic Settings, Pandas, NumPy, Scikit-learn
- **Key Layers**:
  - `app/core/config.py`: Environment-driven configuration (`Settings`)
  - `app/core/db.py`: Supabase client initialization
  - `app/core/security.py`: Bearer token verification via Supabase Auth and organization membership resolution (`AuthContext`, `get_auth_context`)
  - `app/api/routes/`: Versioned/prefixed REST endpoints under `/api`:
    - `/api/health`
    - `/api/organizations/onboard`
    - `/api/facilities`
    - `/api/medicines`, `/api/inventory`, `/api/inventory/issue`, `/api/inventory/receive`
    - `/api/batches`
    - `/api/transfers` (create, approve, reject, complete)
    - `/api/procurement` (create, update, approve)
    - `/api/forecasts`
    - `/api/intelligence/explain`, `/api/intelligence/gemini/explain`, `/api/intelligence/gemini/health`
    - `/api/settings`, `/api/audit`, `/api/notifications`
  - `app/services/`:
    - `forecasting.py`: Demand forecasting and stockout risk calculations
    - `ai_explainer.py`: Supply-chain risk explanation generation
    - `gemini_service.py`: Google Gemini integration and health check

---

## 3. Database Design (`supabase/migrations/`)

Defined across three SQL migrations:
1. `202612090001_synmedix_schema.sql`: Core relational schema (15 tables):
   - `organizations`, `organization_members`, `facilities`
   - `medicines`, `suppliers`, `batches`, `stock_ledger`
   - `transfer_proposals`, `purchase_orders`, `purchase_order_items`
   - `organization_settings`, `user_preferences`, `notification_preferences`
   - `audit_logs`, `ai_configuration`
2. `202612090002_onboarding_rpc.sql`: Organization onboarding RPC.
3. `202612090003_rls_policies.sql`: Row-Level Security (RLS) policies enforcing organization-scoped access.

---

## 4. Security & Multi-Tenancy

- **Authentication**: Protected API routes use Supabase Auth bearer-token verification.
- **Tenant Isolation**: `get_auth_context()` verifies the user's active membership in `organization_members`. Users belonging to multiple organizations must specify `X-Organization-Id`, and cross-organization access is rejected with HTTP 403.
- **Database Enforcement**: PostgreSQL RLS policies provide defense-in-depth at the data layer.
