#!/usr/bin/env bash
set -euo pipefail

WEB_PORT="${1:-8090}"
API_PORT="${2:-18091}"
STORE_MODE="${3:-file}"
STORE_FILE="${4:-./data/mock-api-store.json}"
BACKUP_COUNT="${5:-3}"

mkdir -p ./logs ./.pids

./scripts/doctor.sh "${API_PORT}" "${STORE_MODE}" "${STORE_FILE}" "${BACKUP_COUNT}"

# ensure web port free for python http server
if ss -ltn | awk '{print $4}' | grep -q ":${WEB_PORT}$"; then
  echo "[start-dev] web port ${WEB_PORT} already in use" >&2
  exit 1
fi

# start mock api
./scripts/run-mock-api.sh "${API_PORT}" "${STORE_MODE}" "${STORE_FILE}" "${BACKUP_COUNT}"   > ./logs/mock-api.log 2>&1 &
MOCK_PID=$!
echo "${MOCK_PID}" > ./.pids/mock-api.pid

# start static server
python3 -m http.server "${WEB_PORT}" > ./logs/web.log 2>&1 &
WEB_PID=$!
echo "${WEB_PID}" > ./.pids/web.pid

echo "[start-dev] web:  http://127.0.0.1:${WEB_PORT}/index.html"
echo "[start-dev] api:  http://127.0.0.1:${API_PORT}/api/wall"
echo "[start-dev] logs: ./logs/mock-api.log ./logs/web.log"
echo "[start-dev] stop: ./scripts/stop-dev.sh"
