# JANAPADA AI Architecture (`ai/`)

The `ai/` package is intentionally decoupled from the FastAPI web layer (`backend/app/api`) and ORM layer (`backend/app/db`) so that AI algorithms can be developed, benchmarked, and evaluated offline as well as integrated cleanly via service adapters.

## Module Responsibilities

| Module | Purpose |
| :--- | :--- |
| `contracts.py` | Immutable/typed domain dataclasses shared across all AI components. |
| `interfaces.py` | Abstract protocols/base classes and explicit unconfigured-model errors. |
| `listing_assistant.py` | AI-assisted provider listing creation (guided clarifications & normalization). |
| `extraction.py` | Structured listing extraction from unstructured voice transcripts or rural text. |
| `matching.py` | Hard & soft constraint-aware opportunity matching (distance, language, skills, tools). |
| `ranking.py` | Community-aware recommendation ranking incorporating trust & local context signals. |
| `explanations.py` | Transparent, multilingual-ready recommendation explanations grounded in match factors. |
| `evaluation.py` | Offline evaluation metrics (Precision@K, Recall@K, NDCG@K, constraint satisfaction, extraction F1). |

## Design Principle

No fake AI outputs or hardcoded mock predictions are generated here. Unconfigured learned/generative adapters raise `AIComponentNotConfiguredError` until real model providers or algorithmic implementations are plugged in and evaluated.
