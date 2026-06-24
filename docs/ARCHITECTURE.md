# Architecture

## Overview

VibeForge demonstrates **professional polyglot vibe-coding**: three languages, three services, one product.

```
                    ┌─────────────────────────────────────┐
                    │         React Dashboard (TS)         │
                    │  Code editor · Vibe Score · Samples  │
                    └──────────────────┬──────────────────┘
                                       │ HTTP
                    ┌──────────────────▼──────────────────┐
                    │         Go API Gateway :8080         │
                    │  chi router · rate limit · CORS · log  │
                    └──────────────────┬──────────────────┘
                                       │ HTTP proxy
                    ┌──────────────────▼──────────────────┐
                    │      Python AI Worker :8000          │
                    │  FastAPI · analyze · vibe-score      │
                    └─────────────────────────────────────┘
```

## Why polyglot?

| Language | Role | Why |
|----------|------|-----|
| **Go** | Gateway | Fast, low memory, great for HTTP edge layer |
| **Python** | AI Worker | Rich ecosystem for text/AST analysis, FastAPI speed |
| **TypeScript** | UI | Modern React dashboard, type-safe API client |

## Endpoints

### Gateway (Go)
- `GET /health` — gateway + worker status
- `GET /api/v1/stack` — polyglot stack info
- `POST /api/v1/analyze` → Python `/analyze`
- `POST /api/v1/vibe-score` → Python `/vibe-score`
- `POST /api/v1/explain` → Python `/explain`

### AI Worker (Python)
- `GET /health`
- `POST /analyze` — complexity, issues, suggestions
- `POST /vibe-score` — 0–100 score, grade S–D, tips
- `POST /explain` — human-readable summary

## Vibe Score breakdown

- **structure** — imports, module size, spacing
- **naming** — descriptive vs vague identifiers
- **modern_stack** — async, types, modern patterns
- **ai_ready** — docs, comments, AI-friendly code
- **maintainability** — inverse of complexity

## Deploy

```bash
docker compose up --build
```

## Author

Rizvan Bakaev — portfolio project for hh.ru & freelancermap
