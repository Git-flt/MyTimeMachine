#!/usr/bin/env bash
set -euo pipefail
STORE_FILE="${1:-/tmp/mtm-store-fault.json}"

rm -f "${STORE_FILE}" "${STORE_FILE}.tmp"
mkdir -p "$(dirname "${STORE_FILE}")"
cat > "${STORE_FILE}" <<'JSON'
{
  "wall": [
    {"author":"StableBot","text":"stable-data","at":1700000000000}
  ],
  "chat": []
}
JSON

# simulate crash during write: tmp exists but rename not finished
cat > "${STORE_FILE}.tmp" <<'JSON'
{
  "wall": [
    {"author":"CorruptBot","text":"should-not-be-used","at":1700000000001}
  ],
  "chat": []
}
JSON

# store should still read canonical file safely
node --input-type=module - <<'NODE' "${STORE_FILE}"
import { createFileStore } from './scripts/mock-api/store.mjs';
const filePath = process.argv[2];
const store = createFileStore({ filePath });
const list = store.listWall();
if (!Array.isArray(list) || list.length !== 1 || list[0].author !== 'StableBot') {
  console.error('fault recovery failed', list);
  process.exit(1);
}
console.log('fault smoke ok');
NODE
