# SYNMEDIX System Architecture

## Overview
SYNMEDIX is a modular healthcare supply chain intelligence platform connecting facilities to predict shortages, monitor batch expiry risks, and coordinate surplus redistribution.

## Planned Architecture

### 1. Frontend (`frontend/`)
- **Stack**: React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React
- **Layers**:
  - `src/types/`: Domain TypeScript interfaces (`Facility`, `MedicineBatch`, `ShortageForecast`, `RedistributionMatch`, `HealthStatus`)
  - `src/services/`: Typed API client and endpoint wrappers separated from UI components
  - `src/pages/`: Overview, Inventory, Forecasting, and Redistribution views
  - `src/components/`: Reusable layout, common UI, and chart components

### 2. Backend (`backend/`)
- **Stack**: Python, FastAPI, Pydantic, Pandas, NumPy, Scikit-learn
- **Layers**:
  - `app/core/config.py`: Environment-driven configuration (CORS, Supabase placeholders)
  - `app/schemas/`: Pydantic request/response contracts
  - `app/services/`: Modular business logic and ML pipelines (forecasting, expiry risk, redistribution)
  - `app/api/routes/`: Versioned REST endpoints (`/api/health`, `/api/v1/...`)

### 3. Database & AI/ML (Planned)
- **Database**: Supabase PostgreSQL (configured via environment variables)
- **AI/ML**: Scikit-learn / Pandas demand forecasting and risk scoring pipelines
