#!/bin/bash

set -e

# Stop previous containers
docker compose -f compose-dev.yaml down

# Run migrations
docker compose -f compose-dev.yaml up -d --wait postgres
./goose.sh up

# Start the rest of the containers
docker compose -f compose-dev.yaml up --build -d
