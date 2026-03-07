#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-18091}"
STORE_MODE="${2:-file}"
STORE_FILE="${3:-./data/mock-api-store.json}"
BACKUP_COUNT="${4:-3}"

ok(){ echo "[doctor] ✅ $1"; }
warn(){ echo "[doctor] ⚠️  $1"; }
fail(){ echo "[doctor] ❌ $1"; exit 1; }

command -v node >/dev/null || fail "node not found"
ok "node: $(node -v)"

command -v python3 >/dev/null || warn "python3 not found (demo server may be unavailable)"
command -v curl >/dev/null || fail "curl not found"

if ss -ltn | awk '{print $4}' | grep -q ":${PORT}$"; then
  warn "port ${PORT} is already in use"
else
  ok "port ${PORT} is available"
fi

if [[ "$STORE_MODE" != "memory" && "$STORE_MODE" != "file" ]]; then
  fail "STORE_MODE must be memory|file"
fi
ok "store mode: ${STORE_MODE}"

if ! [[ "$BACKUP_COUNT" =~ ^[0-9]+$ ]]; then
  fail "BACKUP_COUNT must be non-negative integer"
fi
ok "backup count: ${BACKUP_COUNT}"

store_dir="$(dirname "$STORE_FILE")"
mkdir -p "$store_dir" || fail "cannot create store dir: $store_dir"
[ -w "$store_dir" ] || fail "store dir is not writable: $store_dir"
ok "store dir writable: $store_dir"

touch "$STORE_FILE" 2>/dev/null || fail "cannot write store file: $STORE_FILE"
ok "store file writable: $STORE_FILE"

echo "[doctor] done"
