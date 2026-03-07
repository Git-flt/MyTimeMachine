#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-18091}"
node ./scripts/mock-api-server.mjs "${PORT}"
