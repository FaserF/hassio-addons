#!/usr/bin/env bash
set -euo pipefail

# Map Home Assistant Add-on / Docker options into Antigravity CLI 1.5.32+ MDM governance
# and 1.6.0 user-defined custom themes.

GEMINI_DIR="${AGY_GEMINI_DIR:-/root/.gemini}"
THEMES_DIR="${GEMINI_DIR}/antigravity-cli/themes"
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
MDM_DIR="/etc/antigravity"
MDM_FILE="${MDM_DIR}/managed_settings.json"

ALLOW_TURBO="${AGY_ALLOW_TURBO:-false}"
ENABLE_HOOKS="${AGY_ENABLE_SAFETY_HOOKS:-true}"
EXEC_MODE="${AGY_DEFAULT_MODE:-auto}"
WORK_DIR="${AGY_WORK_DIR:-/homeassistant}"

mkdir -p "${MDM_DIR}" "${THEMES_DIR}"

# 1. MDM Admin Governance Controls
jq -nc \
	--argjson allowTurbo "$([ "${ALLOW_TURBO}" = "true" ] && echo true || echo false)" \
	--argjson safetyHooks "$([ "${ENABLE_HOOKS}" = "true" ] && echo true || echo false)" \
	--arg execMode "${EXEC_MODE}" \
	--arg workDir "${WORK_DIR}" \
	'{
		managedBy: "antigravity-headless",
		allowBypassPermissions: $allowTurbo,
		defaultMode: $execMode,
		workspaceRoot: $workDir,
		safetyHooksEnabled: $safetyHooks
	}' >"${MDM_FILE}"
chmod 644 "${MDM_FILE}"

# 2. Custom Themes (Antigravity CLI 1.6.0)
if [ ! -f "${THEMES_DIR}/faserf-glass.json" ]; then
	cat <<'EOF' >"${THEMES_DIR}/faserf-glass.json"
{
  "name": "FaserF Glass",
  "type": "dark",
  "colors": {
    "background": "#0b1120",
    "surface": "#111827",
    "accent": "#38bdf8",
    "text": "#f1f5f9",
    "muted": "#94a3b8",
    "border": "#1e293b",
    "success": "#22c55e",
    "warning": "#f59e0b",
    "error": "#ef4444"
  }
}
EOF
fi

if [ ! -f "${THEMES_DIR}/faserf-oled.json" ]; then
	cat <<'EOF' >"${THEMES_DIR}/faserf-oled.json"
{
  "name": "FaserF OLED",
  "type": "dark",
  "colors": {
    "background": "#000000",
    "surface": "#09090b",
    "accent": "#03a9f4",
    "text": "#fafafa",
    "muted": "#71717a",
    "border": "#27272a",
    "success": "#4ade80",
    "warning": "#fbbf24",
    "error": "#f87171"
  }
}
EOF
fi

# Ensure settings.json preserves statusLine and sets default theme if unset
if [ -f "${CLI_SETTINGS}" ] && command -v jq >/dev/null 2>&1; then
	TMP_CFG="${CLI_SETTINGS}.tmp"
	if jq 'if has("theme") then . else . + {theme: "FaserF Glass"} end' "${CLI_SETTINGS}" >"${TMP_CFG}" 2>/dev/null; then
		mv "${TMP_CFG}" "${CLI_SETTINGS}"
	else
		rm -f "${TMP_CFG}"
	fi
fi
