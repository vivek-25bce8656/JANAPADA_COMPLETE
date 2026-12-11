# JANAPADA (जनपद) — Complete Platform

**Discover Opportunities. Empower Rural India.**  
*AI-Powered Rural Livelihood Access & Opportunity Network*

---

## Overview

JANAPADA is a complete full-stack platform connecting rural livelihood seekers and customers with verified local, regional, and institutional opportunities (agriculture, dairy & allied livelihoods, traditional food, arts & handicrafts, rural experiences & tourism, local services, and skill training) through constraint-aware and community-aware intelligence.

### Implemented Modules

1. **Public Discovery & Verified Opportunities (`/` , `/opportunities`, `/discover`, `/opportunities/:id`)**
   - Natural-language requirement extraction (`CustomerRequirementExtractor`) + editable structured filters (category, location, budget, quantity, availability, keywords, preferences)
   - Stage A–D Hybrid Matching (`HybridDiscoveryMatcher` + `CommunityAwareDiscoveryRanker` + `GroundedDiscoveryExplanationGenerator`) with strict immediate-availability verification and transparent no-match recovery actions
   - Interactive category filtering, privacy-filtered provider contact details, explicit-consent enquiry submission, and private token-based enquiry withdrawal (`/enquiries/withdraw`)
   - Live fairness analytics & reproducible synthetic benchmark (`/discovery/analytics`)
2. **Rural Provider Access Desk (`/provider/*`)**
   - Registration, login, server-side session revocation (`/api/v1/auth/*`)
   - Provider profile & granular contact privacy controls (`/provider/profile`)
   - Structured and AI-assisted listing creation with multilingual (`en`, `te`, `hi`) clarification prompts and explicit AI approval gate (`/provider/listings/new`)
   - Client-side Canvas image compression, EXIF stripping, content-hash deduplication, authenticated preview/delete of draft photos, and listing lifecycle management (`/provider/listings`, `/provider/listings/:id/edit`, `/provider/listings/:id/preview`)
   - Full customer enquiry inbox with status progression (`new` -> `read` -> `responded` -> `closed`) (`/provider/enquiries`)
3. **Administrator Verification Desk (`/admin/listings`)**
   - Role-protected moderation queue for inspecting submitted listings, AI original wording, and uploaded photos
   - Decisions: `under_review`, `verified`, `rejected` (with required feedback), `suspended` (with required feedback)
4. **Seeker Profile & Constraint Matching (`/seeker/profile`)**
   - Seeker registration & profile for skills, preferred language, location, max travel distance, weekly hours, and tools/assets owned
   - Personalized `DeterministicConstraintMatcher` evaluation persisted to `recommendation_logs`

---

## Prerequisites

- **Python** 3.12+
- **Node.js** 20+ (with `npm`)

---

## Clean Setup & Quick Start

### 1. Backend Setup (Python / FastAPI)

From `C:\Projects\JANAPADA_COMPLETE`:

```powershell
# Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install backend dependencies
pip install -r backend\requirements.txt

# Configure environment (if not already present)
Copy-Item backend\.env.example backend\.env

# Run database migrations from scratch
cd backend
alembic upgrade head

# (Optional) Seed initial admin, seeker, verified providers, and sample listings across all 7 categories
python -m app.db.seed

# Start the FastAPI server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:
- API Base: `http://127.0.0.1:8000`
- Health Check: `http://127.0.0.1:8000/api/v1/health`
- Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup (React / Vite)

From `C:\Projects\JANAPADA_COMPLETE\frontend`:

```powershell
# Configure environment (if not already present)
Copy-Item .env.example .env

# Install dependencies
npm.cmd install

# Start development server
npm.cmd run dev
```

Frontend URL:
- Application: `http://localhost:5173`

### Demo Login Accounts (**DEVELOPMENT-ONLY**)

> **Development-Only Notice:** Running `python -m app.db.seed` creates local sample accounts for testing and demonstration only. **Never** enable or reuse these demo credentials or the default development `SECRET_KEY` in any staging or production deployment.

After running `python -m app.db.seed`, the following **development-only** accounts are available:

- **Admin (Verification Desk — dev only)**: `admin@janapada.in` / `AdminPass123!`
- **Provider (Tenali SHG — dev only)**: `tenali.shg@janapada.in` / `ProviderPass123!`
- **Provider (Narmada Dairy — dev only, includes 1 submitted listing ready for review)**: `narmada.dairy@janapada.in` / `ProviderPass123!`
- **Seeker (dev only)**: `seeker@janapada.in` / `SeekerPass123!`

---

## Running Tests & Builds

### Backend & AI Tests

From `C:\Projects\JANAPADA_COMPLETE`:

```powershell
.\.venv\Scripts\python.exe -m pytest backend\tests ai\tests -v
```

### Frontend Typecheck, Production Build & Tests

From `C:\Projects\JANAPADA_COMPLETE\frontend`:

```powershell
npm.cmd run build
npm.cmd test
```

---

## Architecture & Folder Structure

```text
JANAPADA_COMPLETE/
├── ai/                      # Deterministic NLP extraction, hybrid Stage A-D matching & evaluation
├── backend/                 # FastAPI app, SQLAlchemy models, Alembic migrations, services & pytest suite
│   ├── alembic/             # Database schema migrations (0001 through 0006)
│   ├── app/
│   │   ├── api/routes/      # Versioned REST endpoints (/api/v1/*)
│   │   ├── core/            # Config, JWT/session security, logging, exception handlers
│   │   ├── db/              # ORM models, database session, idempotent dev seeder
│   │   ├── schemas/         # Pydantic v2 request/response contracts
│   │   └── services/        # Business logic, audit logging, analytics, matching orchestration
│   └── tests/               # Backend integration & privacy/consent tests
├── docs/                    # Architecture, privacy, and technical specification notes
└── frontend/                # React + TypeScript + Vite + Tailwind CSS + Vitest SPA
    └── src/
        ├── components/      # Reusable UI, navigation, ListingPhoto, StatusBadge, ProtectedRoute
        ├── context/         # Auth, Language (EN/TE/HI), and Online/Health monitoring contexts
        ├── i18n/            # Full English, Telugu, and Hindi translation dictionaries
        ├── pages/           # Code-split public, seeker, provider, and admin pages
        └── services/        # Typed API client with timeouts, retries, and network resilience
```

---

## Admin Initialization & Database Migrations

For local development (Windows):

```powershell
cd C:\Projects\JANAPADA_COMPLETE\backend
..\.venv\Scripts\python.exe -m alembic upgrade head
..\.venv\Scripts\python.exe -m app.db.seed
```

To initialize a custom admin account without seeding sample listings, create an administrator user inside a local Python shell using `app.services.auth_service.hash_password` and `UserRole.ADMIN`, and configure a strong `SECRET_KEY` (at least 32 random characters) inside `backend/.env`. Never commit `.env` files, database files, or production secrets to GitHub.

---

## Public Deployment (Vercel + Render + Hosted PostgreSQL)

- **Frontend (Vercel)**: Set Root Directory to `frontend`, Build Command `npm run build`, Output Directory `dist`, and environment variable `VITE_API_BASE_URL=https://<your-render-service>.onrender.com` (no trailing slash). SPA routes are handled via `frontend/vercel.json`.
- **Backend (Render)**: Set Root Directory to `backend`, Build Command `pip install -r requirements.txt`, Start Command `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `APP_ENV=production`, `DEBUG=false`, a generated 48+ char `SECRET_KEY`, hosted PostgreSQL `DATABASE_URL`, `CORS_ORIGINS=https://<your-vercel-domain>.vercel.app`, and `UPLOAD_DIR` (attach a Render Persistent Disk such as `/var/data/uploads` if uploaded/seeded images must survive restarts).
- **Safe Production Seeding**: In `APP_ENV=production`, `python -m app.db.seed` requires `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD` (min 12 chars each) in environment variables and refuses to seed default development passwords.

---

## Low-Bandwidth & Privacy Design

- **Response Compression & Code Splitting**: FastAPI `GZipMiddleware` compresses JSON responses >= 500 bytes, and Vite splits vendor, translation, admin, and provider chunks cleanly (`vite.config.ts`).
- **Media Optimization**: Client-side JPEG/WebP compression (`<= 1280px`, `<= 2 MB`), EXIF stripping, SHA-256 duplicate detection, and `loading="lazy"` image rendering.
- **Draft Resilience**: Unsaved non-sensitive listing form text auto-saves locally on the device (`janapada_listing_draft_v1`) and clears automatically after submission or explicit discard.
- **Consent & Token Security**: Unchecked consent checkboxes by default, backend consent policy versioning, privacy-filtered public listings, and SHA-256 hashed single-use enquiry withdrawal tokens.

---

## Troubleshooting (Windows)

- **`alembic` or `pytest` fails with database locked**: Stop any running `uvicorn` server on port `8000` before deleting or resetting `backend\janapada_dev.db`, then re-run `alembic upgrade head`.
- **Frontend shows "API offline"**: Verify backend is running at `http://127.0.0.1:8000/api/v1/health` and `frontend\.env` sets `VITE_API_BASE_URL=http://127.0.0.1:8000` (or Vite proxy target matches).
- **Admin moderation images fail to load directly via `<img src>`**: Unverified/draft photos are protected by RBAC and served exclusively through authenticated `/api/v1/provider/listings/{id}/photos/{file}` and `/api/v1/admin/listings/{id}/photos/{file}` endpoints via `ListingPhoto`.

