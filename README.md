# SYNMEDIX

**Predict. Connect. Prevent.**

SYNMEDIX is an AI-powered healthcare supply-chain intelligence platform designed to help healthcare organizations and multi-facility networks predict medicine stockout risks, monitor batch expiry exposure, identify excess inventory, coordinate inter-facility transfers, and optimize procurement decisions.

Live deployment: https://synmedix-1.onrender.com/

---

## Problem Statement

Healthcare facilities frequently experience simultaneous **medicine stockouts** at high-demand clinics and **expiry waste / excess inventory** at neighboring facilities due to fragmented visibility, manual reorder processes, and lack of coordinated redistribution. SYNMEDIX unifies inventory, batch-level expiry tracking, demand forecasting, procurement, and inter-facility transfer workflows in a multi-tenant platform.

---

## Key Features

- **Command Center & Network Health**: Real-time overview of network health, stockout alerts, expiry exposure, and facility coordination.
- **Inventory & Batch Management**: Track medicine stock levels, lot/batch numbers, expiry dates, and stock ledger movements (`issue` and `receive` operations).
- **Stockout & Expiry Intelligence**: Identify at-risk medicines, days-of-cover projections, and expiring batches across facilities.
- **AI Demand Forecasting & Explanations**:
  - Time-series demand forecasting (`backend/app/services/forecasting.py`).
  - AI-assisted operational explanations via `/api/intelligence/explain` and Gemini integration (`/api/intelligence/gemini/explain`, `/api/intelligence/gemini/health`).
- **Inter-Facility Redistribution & Transfers**: Propose, approve, reject, and complete stock transfers between facilities to balance surplus and shortage.
- **Procurement Intelligence**: Create, review, update, and approve purchase orders with supplier and line-item tracking.
- **Multi-Tenant Organization Isolation**: Organization-scoped access control using Supabase Auth JWT verification, `organization_members` membership checks, and PostgreSQL Row-Level Security (RLS) policies.
- **Audit Logging, Notifications & Settings**: Organization-scoped audit trails, notification preferences, and AI/organization configuration.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, React Router v6, Recharts, Leaflet, Lucide React
- **Backend**: Python 3.12, FastAPI, Pydantic / Pydantic Settings, Pandas, NumPy, Scikit-learn
- **Database & Auth**: Supabase (PostgreSQL, Supabase Auth, Row-Level Security)
- **AI Services**: OpenAI / Google Gemini API integrations (configured via environment variables)

---

## Project Structure

- `frontend/` — React + TypeScript + Vite application
- `backend/` — FastAPI REST API, services, and multi-tenant test suite
- `supabase/migrations/` — PostgreSQL schema, onboarding RPC, and RLS policies
- `docs/` — System architecture documentation (`docs/architecture.md`)

---

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.12+
- A Supabase project (URL, anon/service key, JWT secret)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and configure your environment variables (`SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_JWT_SECRET`, `CORS_ORIGINS`, and optional `OPENAI_API_KEY` / `GEMINI_API_KEY`).

Run the API server:

```bash
uvicorn app.main:app --reload --port 8000
```

Health check:
- `GET http://localhost:8000/api/health`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` and Supabase public keys as needed.

Run the development server:

```bash
npm run dev
```

---

## Testing & Verification

### Backend Tests (Pytest)

```bash
cd backend
.\venv\Scripts\python.exe -m pytest
```

The backend test suite covers multi-tenant authentication, organization isolation, facilities, inventory & batches, forecasts, procurement & transfers, and settings/audit/notifications.

### Frontend Build & TypeScript Check

```bash
cd frontend
npm run build
```

This runs `tsc && vite build` to verify TypeScript types and produce the production bundle in `frontend/dist/`.

---

## Deployment

- **Frontend**: Built as static assets via `npm run build` (`frontend/dist/`).
- **Backend**: Served with `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (e.g., on Render).
- Ensure `CORS_ORIGINS` includes the deployed frontend origin and all required Supabase/AI environment variables are set in the hosting environment.
