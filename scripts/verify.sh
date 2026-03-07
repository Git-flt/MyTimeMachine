#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
API_PORT="${2:-18091}"
PERSIST_PORT="${3:-18092}"

echo "[verify] 1/4 running basic smoke..."
./scripts/smoke.sh

echo "[verify] 2/4 running ui smoke on port ${PORT}..."
./scripts/ui-smoke.sh "${PORT}"

echo "[verify] 3/4 running contract smoke on api port ${API_PORT}..."
./scripts/contract-smoke.sh "${API_PORT}"

echo "[verify] 4/4 running persistence smoke on port ${PERSIST_PORT}..."
./scripts/persistence-smoke.sh "${PERSIST_PORT}"

echo "[verify] all checks passed"
