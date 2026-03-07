#!/usr/bin/env bash
set -euo pipefail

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

echo "[stop-dev] done"
