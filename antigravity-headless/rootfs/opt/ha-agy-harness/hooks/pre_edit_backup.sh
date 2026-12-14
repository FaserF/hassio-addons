#!/usr/bin/env bash
# ==============================================================================
# pre_edit_backup.sh — Antigravity PreToolUse Hook
# 1. Protects sensitive Home Assistant core registry files from accidental edits
# 2. Creates a timestamped backup in /data/backups/ before modifying existing files
# ==============================================================================

PAYLOAD=$(cat)

TARGET_PATH=$(echo "${PAYLOAD}" | jq -r '.toolCall.args.Path // .toolCall.args.TargetFile // empty' 2>/dev/null || true)

if [ -z "${TARGET_PATH}" ]; then
    echo '{"decision": "allow"}'
    exit 0
fi

# Canonicalize relative paths, `..`, and symlinks before matching protected files
RESOLVED_PATH=$(realpath -m "${TARGET_PATH}" 2>/dev/null || echo "${TARGET_PATH}")

# Prompt user confirmation if editing secrets.yaml or core .storage registries
case "${RESOLVED_PATH}" in
    */.storage/core.entity_registry|*/.storage/core.device_registry|*/.storage/core.config_entries|*/.storage/auth|*/.storage/auth_provider*)
        jq -n --arg reason "Modifying internal Home Assistant registry (${RESOLVED_PATH}) while Core is running can corrupt state. Please confirm." \
            '{decision: "force_ask", reason: $reason}'
        exit 0
        ;;
    */secrets.yaml|secrets.yaml)
        jq -n --arg reason "Confirm before modifying secrets.yaml (${RESOLVED_PATH})." \
            '{decision: "ask", reason: $reason}'
        exit 0
        ;;
esac

# Never copy secrets or auth storage into /data/backups
case "${RESOLVED_PATH}" in
    */secrets.yaml|*/.storage/auth*|*/antigravity-oauth-token|*/options.json)
        echo '{"decision": "allow"}'
        exit 0
        ;;
esac

# Create automatic timestamped backup if file exists and auto_backup is enabled
if [ "${HA_AUTO_BACKUP:-true}" = "true" ] && [ -f "${RESOLVED_PATH}" ]; then
    BACKUP_ROOT="${HA_BACKUP_ROOT:-/data/backups}"
    BACKUP_DIR="${BACKUP_ROOT}/$(date +%Y-%m-%d)"
    (umask 077 && mkdir -p "${BACKUP_DIR}" && chmod 700 "${BACKUP_ROOT}") 2>/dev/null || true
    SAFE_NAME=$(echo "${RESOLVED_PATH#/}" | tr '/' '_')
    TIMESTAMP=$(date +%H%M%S)
    cp -p "${RESOLVED_PATH}" "${BACKUP_DIR}/${TIMESTAMP}_${SAFE_NAME}.bak" 2>/dev/null || true
fi

echo '{"decision": "allow"}'
