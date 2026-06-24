# VibeForge

**Polyglot AI Developer Platform** — демонстрация professional vibe-coding на нескольких языках.

> Go (gateway) · Python (AI worker) · TypeScript (dashboard)

![stack](https://img.shields.io/badge/Go-1.22-00ADD8?style=flat-square)
![stack](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square)
![stack](https://img.shields.io/badge/React-19-61DAFB?style=flat-square)
![stack](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square)

## Зачем этот проект

VibeForge — **реальный polyglot-проект** для портфолио: микросервисная архитектура, AI-анализ кода, метрики vibe-coding, единый dashboard. Показывает владение **Go, Python, TypeScript** и production-подход (Docker, health checks, rate limit).

## Архитектура

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│  Web Dashboard  │────▶│   Go Gateway     │────▶│  Python AI Worker   │
│  React + Vite   │     │  :8080           │     │  FastAPI :8000      │
│  :5173          │     │  rate-limit, log │     │  analyze, vibe-score│
└─────────────────┘     └──────────────────┘     └─────────────────────┘
```

## Быстрый старт

### Docker (рекомендуется)

```bash
cd ~/Desktop/VibeForge
docker compose up --build
```

- Dashboard: http://localhost:5173
- Go API: http://localhost:8080
- Python worker: http://localhost:8000

### Локально (3 терминала)

```bash
# 1. Python AI worker
cd services/ai-worker
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 2. Go gateway
cd services/gateway
go run ./cmd/server

# 3. Web dashboard
cd apps/web
npm install && npm run dev
```

## API

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/health` | Health всех сервисов |
| POST | `/api/v1/analyze` | Анализ кода (Python) |
| POST | `/api/v1/vibe-score` | Vibe-coding score 0–100 |
| POST | `/api/v1/explain` | Объяснение фрагмента кода |
| GET | `/api/v1/stack` | Информация о polyglot-стеке |

## Стек

| Слой | Технологии |
|------|------------|
| Gateway | Go 1.22, chi, zerolog, rate limiting |
| AI Worker | Python 3.12, FastAPI, Pydantic, AST/heuristics |
| Dashboard | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Infra | Docker Compose, Makefile |

## Автор

**Rizvan Bakaev** — Full-Stack & Vibe-Coder  
Portfolio: https://rizvan-portfolio-website.preview.layero.ru  
GitHub: https://github.com/Rizvan-1432

## Лицензия

MIT
