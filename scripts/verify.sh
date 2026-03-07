#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
API_PORT="${2:-18091}"

echo "[verify] 1/3 running basic smoke..."
./scripts/smoke.sh

echo "[verify] 2/3 running ui smoke on port ${PORT}..."
./scripts/ui-smoke.sh "${PORT}"

echo "[verify] 3/3 running contract smoke on api port ${API_PORT}..."
./scripts/contract-smoke.sh "${API_PORT}"

echo "[verify] all checks passed"
