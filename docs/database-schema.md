# JANAPADA Database Schema (Foundation)

The relational schema uses SQLAlchemy 2.0 portable types (`Uuid`, `String`, `Text`, `Float`, `Boolean`, `DateTime(timezone=True)`, `JSON`) so that local development runs seamlessly on **SQLite** while production runs on **PostgreSQL** via `DATABASE_URL`.

## Core Tables

1. **`locations`** — Rural administrative geography (`state`, `district`, `block`, `village_or_panchayat`, `pincode`, coordinates).
2. **`users`** — Platform participants (`seeker`, `provider`, `coordinator`, `admin`), language preference, and location reference.
3. **`provider_profiles`** — Livelihood opportunity providers (`fpo`, `shg`, `msme`, `ngo`, `govt_scheme`, `local_enterprise`, `individual`) and verification state.
4. **`seeker_profiles`** — Rural seekers' skills (`JSON`), real-world constraints (`JSON`), and livelihood goals.
5. **`opportunities`** — Structured livelihood listings with category, compensation bounds, raw text provenance (`raw_input_text`), AI-extracted metadata, required skills, constraints, and community verification flag.
6. **`recommendation_logs`** — Evaluation and audit trail storing match scores, rank positions, constraint satisfaction flags, explanation payloads, and model versions.

## Migrations

Managed with Alembic (`backend/alembic/`). Run `alembic upgrade head` from `backend/`.
