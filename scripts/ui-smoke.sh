#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
BASE_URL="http://127.0.0.1:${PORT}"

python3 -m http.server "${PORT}" >/tmp/mtm-ui-smoke-server.log 2>&1 &
SERVER_PID=$!
trap 'kill ${SERVER_PID} >/dev/null 2>&1 || true' EXIT

for _ in {1..20}; do
  if curl -fsS "${BASE_URL}/index.html" >/dev/null; then
    break
  fi
  sleep 0.2
done

BASE_URL="${BASE_URL}" npx -y -p @playwright/test playwright test tests/ui-smoke.spec.js --workers=1 --reporter=line
