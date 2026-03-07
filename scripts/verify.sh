#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"

echo "[verify] 1/2 running basic smoke..."
./scripts/smoke.sh

echo "[verify] 2/2 running ui smoke on port ${PORT}..."
./scripts/ui-smoke.sh "${PORT}"

echo "[verify] all checks passed"
