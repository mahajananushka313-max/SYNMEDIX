# SYNMEDIX

**Predict. Connect. Prevent.**

AI-powered healthcare supply chain intelligence platform designed to help healthcare facilities predict medicine shortages, detect expiry risks, identify surplus inventory, and coordinate redistribution.

## Project Structure

- `frontend/` — React + TypeScript + Vite + Tailwind CSS
- `backend/` — Python + FastAPI
- `docs/` — Architecture and technical documentation

## Quick Start

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Health Check
- `GET http://localhost:8000/api/health`
