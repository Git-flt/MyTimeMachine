#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
echo "[MyTimeMachine] serving at http://localhost:${PORT}"
python3 -m http.server "${PORT}"
