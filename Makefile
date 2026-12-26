.PHONY: setup api web

setup:
	cd backend && npm ci && (test -f .env || cp .env.example .env)
	cd frontend && npm ci

api:
	cd backend && npm run start:dev

web:
	cd frontend && npm run dev