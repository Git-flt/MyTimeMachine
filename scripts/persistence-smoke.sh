#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-18092}"
BASE_URL="http://127.0.0.1:${PORT}"
STORE_FILE="${2:-/tmp/mtm-store-test.json}"

rm -f "${STORE_FILE}"

start_server() {
  MTM_STORE_MODE=file MTM_STORE_FILE="${STORE_FILE}" PORT="${PORT}" node ./scripts/mock-api-server.mjs "${PORT}" >/tmp/mtm-persist.log 2>&1 &
  SERVER_PID=$!
  for _ in {1..40}; do
    if curl -fsS "${BASE_URL}/api/wall" >/dev/null 2>&1; then
      return 0
    fi
    sleep 0.2
  done
  echo "server did not start" >&2
  return 1
}

stop_server() {
  kill "${SERVER_PID}" >/dev/null 2>&1 || true
  wait "${SERVER_PID}" 2>/dev/null || true
}

start_server
curl -fsS -X POST "${BASE_URL}/api/wall"   -H 'Content-Type: application/json'   -d '{"author":"PersistBot","text":"persist me"}' >/dev/null
stop_server

start_server
BODY=$(curl -fsS "${BASE_URL}/api/wall")
stop_server

echo "$BODY" | grep -q 'PersistBot'
echo "$BODY" | grep -q 'persist me'

echo "persistence smoke ok"
