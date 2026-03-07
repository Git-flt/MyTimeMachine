#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
API_PORT="${2:-18091}"
PERSIST_PORT="${3:-18092}"
FAULT_STORE_FILE="${4:-/tmp/mtm-store-fault.json}"
BACKUP_STORE_FILE="${5:-/tmp/mtm-store-backup.json}"

echo "[verify] 1/6 running basic smoke..."
./scripts/smoke.sh

echo "[verify] 2/6 running ui smoke on port ${PORT}..."
./scripts/ui-smoke.sh "${PORT}"

echo "[verify] 3/6 running contract smoke on api port ${API_PORT}..."
./scripts/contract-smoke.sh "${API_PORT}"

echo "[verify] 4/6 running persistence smoke on port ${PERSIST_PORT}..."
./scripts/persistence-smoke.sh "${PERSIST_PORT}"

echo "[verify] 5/6 running fault-recovery smoke..."
./scripts/persistence-fault-smoke.sh "${FAULT_STORE_FILE}"

echo "[verify] 6/6 running backup-rotation smoke..."
./scripts/persistence-backup-smoke.sh "${BACKUP_STORE_FILE}"

echo "[verify] all checks passed"
