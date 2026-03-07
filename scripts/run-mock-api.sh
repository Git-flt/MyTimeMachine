#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-18091}"
STORE_MODE="${2:-memory}"
STORE_FILE="${3:-./data/mock-api-store.json}"
BACKUP_COUNT="${4:-3}"

if ! [[ "$PORT" =~ ^[0-9]+$ ]] || [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
  echo "[run-mock-api] invalid port: $PORT" >&2
  exit 1
fi

if [[ "$STORE_MODE" != "memory" && "$STORE_MODE" != "file" ]]; then
  echo "[run-mock-api] invalid STORE_MODE: $STORE_MODE (allowed: memory|file)" >&2
  exit 1
fi

if ! [[ "$BACKUP_COUNT" =~ ^[0-9]+$ ]]; then
  echo "[run-mock-api] invalid BACKUP_COUNT: $BACKUP_COUNT" >&2
  exit 1
fi

echo "[run-mock-api] port=$PORT mode=$STORE_MODE file=$STORE_FILE backupCount=$BACKUP_COUNT"

MTM_STORE_MODE="$STORE_MODE" MTM_STORE_FILE="$STORE_FILE" MTM_STORE_BACKUP_COUNT="$BACKUP_COUNT" node ./scripts/mock-api-server.mjs "$PORT"
