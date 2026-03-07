#!/usr/bin/env bash
set -euo pipefail

WEB_PORT="${1:-8090}"
API_PORT="${2:-18091}"

kill_if_exists() {
  local f="$1"
  if [ -f "$f" ]; then
    local pid
    pid="$(cat "$f" || true)"
    if [ -n "${pid}" ] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      echo "[stop-dev] stopped pid ${pid}"
    fi
    rm -f "$f"
  fi
}

kill_if_exists ./.pids/mock-api.pid
kill_if_exists ./.pids/web.pid

# fallback cleanup for child processes / stale listeners
pkill -f "mock-api-server.mjs ${API_PORT}" 2>/dev/null || true
pkill -f "http.server ${WEB_PORT}" 2>/dev/null || true

echo "[stop-dev] done"
