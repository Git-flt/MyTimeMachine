#!/usr/bin/env bash
set -euo pipefail

WEB_PORT="${1:-8090}"
API_PORT="${2:-18091}"
STORE_MODE="${3:-file}"
STORE_FILE="${4:-./data/mock-api-store.json}"
BACKUP_COUNT="${5:-3}"

echo "[restart-dev] stopping..."
./scripts/stop-dev.sh "${WEB_PORT}" "${API_PORT}"

echo "[restart-dev] starting..."
./scripts/start-dev.sh "${WEB_PORT}" "${API_PORT}" "${STORE_MODE}" "${STORE_FILE}" "${BACKUP_COUNT}"

sleep 1

echo "[restart-dev] status..."
./scripts/status-dev.sh "${WEB_PORT}" "${API_PORT}"
