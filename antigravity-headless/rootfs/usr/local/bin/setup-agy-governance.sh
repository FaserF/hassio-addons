#!/usr/bin/env bash
set -euo pipefail

# Map Home Assistant Add-on / Docker options into Antigravity CLI 1.5.32+ MDM governance,
# FaserF Dark theme plugin (from FaserF/repo-template releases), and tokrim (tkr) hooks.

GEMINI_DIR="${AGY_GEMINI_DIR:-/root/.gemini}"
PLUGIN_DIR="${GEMINI_DIR}/config/plugins/faserf-agy-theme"
THEMES_DIR="${GEMINI_DIR}/antigravity-cli/themes"
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
MDM_DIR="/etc/antigravity"
MDM_FILE="${MDM_DIR}/managed_settings.json"

# renovate: datasource=github-releases depName=FaserF/repo-template
THEME_REPO="${FASERF_THEME_REPO:-FaserF/repo-template}"
ALLOW_TURBO="${AGY_ALLOW_TURBO:-false}"
ENABLE_HOOKS="${AGY_ENABLE_SAFETY_HOOKS:-true}"
EXEC_MODE="${AGY_DEFAULT_MODE:-auto}"
WORK_DIR="${AGY_WORK_DIR:-/homeassistant}"

mkdir -p "${MDM_DIR}" "${THEMES_DIR}" "${GEMINI_DIR}/config/plugins"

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

# 2. Fetch & update FaserF Dark AGY theme plugin from repo-template releases (best-effort)
install_faserf_theme() {
	local tmp_dir rel_json zip_url sums_url expected actual
	tmp_dir="$(mktemp -d)"
	trap 'rm -rf "$tmp_dir"' RETURN
	rel_json="$(curl -fsSL --max-time 15 -H "Accept: application/vnd.github+json" \
		"https://api.github.com/repos/${THEME_REPO}/releases/latest" 2>/dev/null || true)"
	if [ -z "$rel_json" ]; then
		return 1
	fi
	zip_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "faserf-agy-theme.zip") | .browser_download_url' | head -n1)"
	sums_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "SHA256SUMS.txt") | .browser_download_url' | head -n1)"
	if [ -z "$zip_url" ]; then
		return 1
	fi
	curl -fsSL --max-time 30 "$zip_url" -o "${tmp_dir}/faserf-agy-theme.zip" || return 1
	if [ -n "$sums_url" ]; then
		curl -fsSL --max-time 15 "$sums_url" -o "${tmp_dir}/SHA256SUMS.txt" || return 1
		expected="$(awk '$2 ~ /faserf-agy-theme\.zip$/ { print $1 }' "${tmp_dir}/SHA256SUMS.txt" | head -n1)"
		if [ -n "$expected" ]; then
			actual="$(sha256sum "${tmp_dir}/faserf-agy-theme.zip" | awk '{ print $1 }')"
			if [ "$expected" != "$actual" ]; then
				echo "[governance] faserf-agy-theme SHA-256 mismatch; keeping existing theme." >&2
				return 1
			fi
		fi
	fi
	rm -rf "${PLUGIN_DIR}"
	mkdir -p "${PLUGIN_DIR}"
	unzip -qo "${tmp_dir}/faserf-agy-theme.zip" -d "${PLUGIN_DIR}"
	if [ -f "${PLUGIN_DIR}/cli/faserf-dark.json" ]; then
		cp -f "${PLUGIN_DIR}/cli/faserf-dark.json" "${THEMES_DIR}/faserf-dark.json"
	fi
	echo "[governance] Installed FaserF Dark theme plugin -> ${PLUGIN_DIR}"
}

install_faserf_theme || echo "[governance] Using local fallback FaserF Dark CLI theme."

# Fallback CLI theme if offline and not yet present
if [ ! -f "${THEMES_DIR}/faserf-dark.json" ]; then
	cat <<'EOF' >"${THEMES_DIR}/faserf-dark.json"
{
  "name": "FaserF Dark",
  "type": "dark",
  "colors": {
    "background": "#0a0d14",
    "surface": "#121722",
    "accent": "#8faeff",
    "text": "#eef2f8",
    "muted": "#9aa8bc",
    "border": "#263042",
    "success": "#4cc38a",
    "warning": "#e6b450",
    "error": "#ef6b6b"
  }
}
EOF
fi

# Ensure settings.json preserves statusLine and defaults to FaserF Dark (migrating legacy FaserF Glass)
if [ -f "${CLI_SETTINGS}" ] && command -v jq >/dev/null 2>&1; then
	TMP_CFG="${CLI_SETTINGS}.tmp"
	if jq 'if (has("theme") | not) or .theme == "FaserF Glass" then . + {theme: "FaserF Dark"} else . end' "${CLI_SETTINGS}" >"${TMP_CFG}" 2>/dev/null; then
		mv "${TMP_CFG}" "${CLI_SETTINGS}"
	else
		rm -f "${TMP_CFG}"
	fi
fi

# 3. Initialize tokrim (tkr) auto-rewrite hook & rules for Antigravity CLI
if command -v tkr >/dev/null 2>&1; then
	tkr init --agy --hook --yes >/dev/null 2>&1 || echo "[governance] Warning: tkr init --agy --hook failed."
fi
