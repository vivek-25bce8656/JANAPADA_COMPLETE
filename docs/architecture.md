# JANAPADA System Architecture

## Architectural Layers

1. **Frontend (`frontend/`)**
   - React 19 + TypeScript + Vite + Tailwind CSS + React Router + Lucide Icons
   - Communicates exclusively with Backend REST API (`/api/v1/...`)
   - Enforces resilient error boundaries and typed API clients (`src/services/api.ts`)

2. **Backend API (`backend/app/`)**
   - FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic
   - Layered design:
     - `core/`: environment configuration, logging, centralized JSON error handlers
     - `db/`: portable SQLAlchemy ORM models (`SQLite` locally, `PostgreSQL` in production)
     - `schemas/`: strict Pydantic request/response contracts
     - `api/routes/`: versioned REST endpoints (`/api/v1/health`, future domain routers)

3. **AI Intelligence Package (`ai/`)**
   - Pure Python module decoupled from HTTP and ORM internals
   - Defines explicit domain dataclasses (`contracts.py`), abstract interfaces (`interfaces.py`), deterministic baseline constraint matching (`matching.py`), and offline evaluation metrics (`evaluation.py`)
   - Model-backed components (`listing_assistant.py`, `extraction.py`, `ranking.py`, `explanations.py`) raise `AIComponentNotConfiguredError` until real providers/algorithms are wired and benchmarked.

## Environment & Configuration

- All runtime configuration is injected via environment variables (`backend/.env`, `frontend/.env`).
- Secrets and `.env` files are excluded from version control via `.gitignore`.
