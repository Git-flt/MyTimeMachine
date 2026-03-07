#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-18091}"
BASE_URL="http://127.0.0.1:${PORT}"

node ./scripts/mock-api-server.mjs "${PORT}" >/tmp/mtm-mock-api.log 2>&1 &
SERVER_PID=$!
trap 'kill ${SERVER_PID} >/dev/null 2>&1 || true' EXIT

for _ in {1..40}; do
  if curl -fsS "${BASE_URL}/api/wall" >/dev/null 2>&1; then
    break
  fi
  sleep 0.2
done

BASE_URL="${BASE_URL}" npx -y -p @playwright/test playwright test tests/ui-contract.spec.js --workers=1 --reporter=line
sleep 8
BASE_URL="${BASE_URL}" npx -y -p @playwright/test playwright test tests/api-rate-limit.spec.js --workers=1 --reporter=line
