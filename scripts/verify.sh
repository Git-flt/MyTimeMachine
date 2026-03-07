#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
API_PORT="${2:-18091}"
PERSIST_PORT="${3:-18092}"
FAULT_STORE_FILE="${4:-/tmp/mtm-store-fault.json}"

echo "[verify] 1/5 running basic smoke..."
./scripts/smoke.sh

echo "[verify] 2/5 running ui smoke on port ${PORT}..."
./scripts/ui-smoke.sh "${PORT}"

echo "[verify] 3/5 running contract smoke on api port ${API_PORT}..."
./scripts/contract-smoke.sh "${API_PORT}"

echo "[verify] 4/5 running persistence smoke on port ${PERSIST_PORT}..."
./scripts/persistence-smoke.sh "${PERSIST_PORT}"

echo "[verify] 5/5 running fault-recovery smoke..."
./scripts/persistence-fault-smoke.sh "${FAULT_STORE_FILE}"

echo "[verify] all checks passed"
