.PHONY: dev docker up down test

dev:
	@echo "Run in 3 terminals: make worker, make gateway, make web"

worker:
	cd services/ai-worker && python3 -m uvicorn main:app --reload --port 8000

gateway:
	cd services/gateway && go run ./cmd/server

web:
	cd apps/web && npm run dev

docker:
	docker compose up --build

down:
	docker compose down

test:
	cd services/ai-worker && python3 -m pytest -q
	cd services/gateway && go test ./...
