#!/bin/bash

set -e
echo "sourcing .profile"
. "/home/github/.profile" || echo "Failed to source .profile"

# Stop previous containers
docker compose down

# Run migrations
docker compose up -d --wait postgres
./goose.sh up

# Start the rest of the containers
docker compose up --build -d
