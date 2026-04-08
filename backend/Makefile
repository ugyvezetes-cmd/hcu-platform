.PHONY: help install dev build test lint format clean docker-up docker-down docker-logs

help:
	@echo "HCU Platform Backend - Available commands:"
	@echo ""
	@echo "Installation:"
	@echo "  make install              Install dependencies"
	@echo ""
	@echo "Development:"
	@echo "  make dev                  Start development server with hot reload"
	@echo "  make dev-debug            Start development server in debug mode"
	@echo ""
	@echo "Building:"
	@echo "  make build                Build for production"
	@echo "  make build-watch          Build in watch mode"
	@echo ""
	@echo "Testing:"
	@echo "  make test                 Run tests"
	@echo "  make test-watch           Run tests in watch mode"
	@echo "  make test-cov             Run tests with coverage"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint                 Run ESLint"
	@echo "  make format               Format code with Prettier"
	@echo ""
	@echo "Database:"
	@echo "  make migration-generate   Generate TypeORM migration"
	@echo "  make migration-run        Run migrations"
	@echo "  make migration-revert     Revert last migration"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up            Start Docker containers (dev)"
	@echo "  make docker-up-prod       Start Docker containers (prod)"
	@echo "  make docker-down          Stop Docker containers"
	@echo "  make docker-logs          View Docker logs"
	@echo "  make docker-clean         Remove Docker images and containers"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean                Remove dist and node_modules"

install:
	npm install

dev:
	npm run start:dev

dev-debug:
	npm run start:debug

build:
	npm run build

build-watch:
	npm run build -- --watch

test:
	npm run test

test-watch:
	npm run test:watch

test-cov:
	npm run test:cov

lint:
	npm run lint

format:
	npm run format

migration-generate:
	npm run migration:generate

migration-run:
	npm run migration:run

migration-revert:
	npm run migration:revert

docker-up:
	docker-compose up -d

docker-up-prod:
	docker-compose -f docker-compose.prod.yml up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f

docker-clean:
	docker-compose down -v
	docker rmi hcu-platform-backend:latest

clean:
	rm -rf dist node_modules
	npm cache clean --force
