#!/usr/bin/env bash
set -euo pipefail

show_one() {
  local name="$1"
  local pid_file="$2"
  local port="$3"
  local log_file="$4"

  echo "[status-dev] ${name}"

  if [ -f "$pid_file" ]; then
    local pid
    pid="$(cat "$pid_file" 2>/dev/null || true)"
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo "  pid: ${pid} (running)"
    else
      echo "  pid: ${pid:-unknown} (not running)"
    fi
  else
    echo "  pid: (pid file missing)"
  fi

  if ss -ltn | awk '{print $4}' | grep -q ":${port}$"; then
    echo "  port ${port}: listening"
  else
    echo "  port ${port}: not listening"
  fi

  if [ -f "$log_file" ]; then
    echo "  log tail (${log_file}):"
    tail -n 5 "$log_file" | sed 's/^/    /'
  else
    echo "  log: (missing ${log_file})"
  fi
}

WEB_PORT="${1:-8090}"
API_PORT="${2:-18091}"

show_one "web" "./.pids/web.pid" "$WEB_PORT" "./logs/web.log"
show_one "mock-api" "./.pids/mock-api.pid" "$API_PORT" "./logs/mock-api.log"
