.PHONY: all build run test lint migrate-up migrate-down docker-up docker-down

# Go binary
BINARY_NAME=krone-api

all: build test lint

build:
	go build -o bin/$(BINARY_NAME) cmd/krone-api/main.go

run: build
	./bin/$(BINARY_NAME)

test:
	go test ./...

lint:
	golangci-lint run

# Docker
docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

# Migrations (Assumes atlas or a custom tool is installed)
migrate-up:
	# Example: atlas migrate apply --url "postgres://krone_user:krone_password@localhost:5432/krone_db?sslmode=disable"
	@echo "Running migrations up..."

migrate-down:
	@echo "Running migrations down..."
