#!/usr/bin/env bash
set -euo pipefail
STORE_FILE="${1:-/tmp/mtm-store-backup.json}"

rm -f "${STORE_FILE}" "${STORE_FILE}.tmp" "${STORE_FILE}.bak."*

node --input-type=module - <<'NODE' "${STORE_FILE}"
import { createFileStore } from './scripts/mock-api/store.mjs';
const filePath = process.argv[2];
const store = createFileStore({ filePath, backupCount: 3 });
for (let i = 1; i <= 5; i++) {
  await store.addWall({ author: `B${i}`, text: `t${i}`, at: Date.now() + i });
}
console.log('writes ok');
NODE

[ -f "${STORE_FILE}.bak.1" ]
[ -f "${STORE_FILE}.bak.2" ]
[ -f "${STORE_FILE}.bak.3" ]
[ ! -f "${STORE_FILE}.bak.4" ]

echo "backup smoke ok"
