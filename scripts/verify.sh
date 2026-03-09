#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8090}"
API_PORT="${2:-18091}"
PERSIST_PORT="${3:-18092}"
FAULT_STORE_FILE="${4:-/tmp/mtm-store-fault.json}"
BACKUP_STORE_FILE="${5:-/tmp/mtm-store-backup.json}"

RESULTS_DIR="test-results"
mkdir -p "${RESULTS_DIR}"

TS="$(date +%Y%m%d-%H%M%S)"
REPORT_JSON="${RESULTS_DIR}/verify-${TS}.json"
LATEST_JSON="${RESULTS_DIR}/verify-latest.json"

START_EPOCH="$(date +%s)"

STEP_NAMES=(
  "basic_smoke"
  "ui_smoke"
  "contract_smoke"
  "persistence_smoke"
  "fault_recovery_smoke"
  "backup_rotation_smoke"
)
STEP_COMMANDS=(
  "./scripts/smoke.sh"
  "./scripts/ui-smoke.sh ${PORT}"
  "./scripts/contract-smoke.sh ${API_PORT}"
  "./scripts/persistence-smoke.sh ${PERSIST_PORT}"
  "./scripts/persistence-fault-smoke.sh ${FAULT_STORE_FILE}"
  "./scripts/persistence-backup-smoke.sh ${BACKUP_STORE_FILE}"
)

STEP_STATUSES=()
ALL_OK=1

run_step() {
  local idx="$1"
  local step="${STEP_NAMES[$idx]}"
  local cmd="${STEP_COMMANDS[$idx]}"

  echo "[verify] $((idx + 1))/${#STEP_NAMES[@]} running ${step}..."
  if bash -lc "${cmd}"; then
    STEP_STATUSES+=("ok")
  else
    STEP_STATUSES+=("failed")
    ALL_OK=0
  fi
}

for i in "${!STEP_NAMES[@]}"; do
  run_step "$i"
done

END_EPOCH="$(date +%s)"
DURATION_SEC="$((END_EPOCH - START_EPOCH))"

if [ "$ALL_OK" -eq 1 ]; then
  OVERALL="passed"
  EXIT_CODE=0
  echo "[verify] all checks passed"
else
  OVERALL="failed"
  EXIT_CODE=1
  echo "[verify] checks failed"
fi

FAILED_STEPS=()
for i in "${!STEP_NAMES[@]}"; do
  if [ "${STEP_STATUSES[$i]}" != "ok" ]; then
    FAILED_STEPS+=("${STEP_NAMES[$i]}")
  fi
done
FAILED_COUNT="${#FAILED_STEPS[@]}"
TOTAL_COUNT="${#STEP_NAMES[@]}"

if [ "$FAILED_COUNT" -eq 0 ]; then
  SUMMARY_LINE="[verify:summary] status=${OVERALL} duration=${DURATION_SEC}s steps=${TOTAL_COUNT} failed=0"
  BRIEF_LINE="[verify:brief] ✅ PASS ${DURATION_SEC}s failed=0 first_failed=-"
else
  FAILED_JOINED="$(IFS=','; echo "${FAILED_STEPS[*]}")"
  FIRST_FAILED="${FAILED_STEPS[0]}"
  SUMMARY_LINE="[verify:summary] status=${OVERALL} duration=${DURATION_SEC}s steps=${TOTAL_COUNT} failed=${FAILED_COUNT} failed_steps=${FAILED_JOINED}"
  BRIEF_LINE="[verify:brief] 🚨 FAIL ${DURATION_SEC}s failed=${FAILED_COUNT} first_failed=${FIRST_FAILED}"
fi
echo "${SUMMARY_LINE}"
echo "${BRIEF_LINE}"

{
  echo "{"
  echo "  \"status\": \"${OVERALL}\","
  echo "  \"summary\": \"${SUMMARY_LINE}\","
  echo "  \"brief\": \"${BRIEF_LINE}\","
  echo "  \"startedAt\": \"$(date -d @${START_EPOCH} -Iseconds)\","
  echo "  \"finishedAt\": \"$(date -d @${END_EPOCH} -Iseconds)\","
  echo "  \"durationSec\": ${DURATION_SEC},"
  echo "  \"failedCount\": ${FAILED_COUNT},"
  echo "  \"ports\": { \"web\": ${PORT}, \"api\": ${API_PORT}, \"persist\": ${PERSIST_PORT} },"
  echo "  \"artifacts\": {"
  echo "    \"faultStoreFile\": \"${FAULT_STORE_FILE}\","
  echo "    \"backupStoreFile\": \"${BACKUP_STORE_FILE}\""
  echo "  },"
  echo "  \"steps\": ["
  for i in "${!STEP_NAMES[@]}"; do
    sep=","; [ "$i" -eq $(( ${#STEP_NAMES[@]} - 1 )) ] && sep=""
    echo "    { \"name\": \"${STEP_NAMES[$i]}\", \"status\": \"${STEP_STATUSES[$i]}\" }${sep}"
  done
  echo "  ],"
  echo "  \"failedSteps\": ["
  for i in "${!FAILED_STEPS[@]}"; do
    sep=","; [ "$i" -eq $(( ${#FAILED_STEPS[@]} - 1 )) ] && sep=""
    echo "    \"${FAILED_STEPS[$i]}\"${sep}"
  done
  echo "  ]"
  echo "}"
} > "${REPORT_JSON}"

cp "${REPORT_JSON}" "${LATEST_JSON}"
echo "[verify] report written: ${REPORT_JSON}"
echo "[verify] latest report: ${LATEST_JSON}"

exit "${EXIT_CODE}"
