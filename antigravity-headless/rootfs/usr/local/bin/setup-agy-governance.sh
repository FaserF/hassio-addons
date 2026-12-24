#!/usr/bin/env bash
set -euo pipefail

# Map Home Assistant Add-on / Docker options into Antigravity CLI 1.5.32+ MDM governance,
# FaserF Dark v2 theme plugin (opt-out via AGY_FASERF_THEME=false), and tokrim (tkr) hooks.

GEMINI_DIR="${AGY_GEMINI_DIR:-/root/.gemini}"
PLUGIN_DIR="${GEMINI_DIR}/config/plugins/faserf-agy-theme"
THEMES_DIR="${GEMINI_DIR}/antigravity-cli/themes"
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
MDM_DIR="/etc/antigravity"
MDM_FILE="${MDM_DIR}/managed_settings.json"

# renovate: datasource=github-releases depName=FaserF/repo-template
THEME_REPO="${FASERF_THEME_REPO:-FaserF/repo-template}"
ENABLE_THEME="${AGY_FASERF_THEME:-true}"
ALLOW_TURBO="${AGY_ALLOW_TURBO:-false}"
ENABLE_HOOKS="${AGY_ENABLE_SAFETY_HOOKS:-true}"
EXEC_MODE="${AGY_DEFAULT_MODE:-auto}"
WORK_DIR="${AGY_WORK_DIR:-/homeassistant}"

# Read Home Assistant add-on option if available and env var not explicitly set
if [ -z "${AGY_FASERF_THEME:-}" ] && [ -f /data/options.json ] && command -v jq >/dev/null 2>&1; then
	ENABLE_THEME="$(jq -r 'if has("enable_faserf_theme") then (.enable_faserf_theme | tostring) else "true" end' /data/options.json 2>/dev/null || echo "true")"
fi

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

# 2. FaserF Dark v2 Theme Plugin (enabled by default; opt-out via AGY_FASERF_THEME=false)
install_faserf_theme() {
	local tmp_dir rel_json zip_url sums_url expected actual
	tmp_dir="$(mktemp -d)"
	trap 'rm -rf "$tmp_dir"' RETURN
	rel_json=""
	if [ -f /usr/lib/bashio/faserf_github_api.sh ]; then
		# shellcheck source=/dev/null
		source /usr/lib/bashio/faserf_github_api.sh 2>/dev/null || true
	fi
	if command -v faserf_github_api_get >/dev/null 2>&1; then
		if [ "$(faserf_github_api_get "/repos/${THEME_REPO}/releases/latest" "${tmp_dir}/theme_rel.json" "" 15 2>/dev/null || echo "000")" = "200" ]; then
			rel_json="$(cat "${tmp_dir}/theme_rel.json")"
		fi
	else
		rel_json="$(curl -fsSL --max-time 15 -H "Accept: application/vnd.github+json" \
			"https://api.github.com/repos/${THEME_REPO}/releases/latest" 2>/dev/null || true)"
	fi
	[ -n "$rel_json" ] || return 1
	zip_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "faserf-agy-theme.zip") | .browser_download_url' | head -n1)"
	sums_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "SHA256SUMS.txt") | .browser_download_url' | head -n1)"
	[ -n "$zip_url" ] || return 1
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
	if [ -f "${PLUGIN_DIR}/scripts/update-scene.mjs" ] && command -v node >/dev/null 2>&1; then
		node "${PLUGIN_DIR}/scripts/update-scene.mjs" --auto --out "${PLUGIN_DIR}" >/dev/null 2>&1 || true
	fi
	echo "[governance] Updated FaserF Dark v3 theme plugin -> ${PLUGIN_DIR}"
}

if [ "${ENABLE_THEME}" = "true" ]; then
	install_faserf_theme || echo "[governance] Using local fallback FaserF Dark v2 CLI theme."

	if [ ! -f "${THEMES_DIR}/faserf-dark.json" ]; then
		cat <<'EOF' >"${THEMES_DIR}/faserf-dark.json"
{
  "name": "FaserF Dark",
  "type": "dark",
  "colors": {
    "background": "#070b14",
    "surface": "#0e1422",
    "accent": "#3b5bdb",
    "text": "#eef2f9",
    "muted": "#8e9eb5",
    "border": "#1e293d",
    "success": "#4cc38a",
    "warning": "#e6b450",
    "error": "#ef6b6b"
  }
}
EOF
	fi

	# Ensure settings.json defaults to FaserF Dark (migrating legacy FaserF Glass)
	if [ -f "${CLI_SETTINGS}" ] && command -v jq >/dev/null 2>&1; then
		TMP_CFG="${CLI_SETTINGS}.tmp"
		if jq 'if (has("theme") | not) or .theme == "FaserF Glass" then . + {theme: "FaserF Dark"} else . end' "${CLI_SETTINGS}" >"${TMP_CFG}" 2>/dev/null; then
			mv "${TMP_CFG}" "${CLI_SETTINGS}"
		else
			rm -f "${TMP_CFG}"
		fi
	fi
else
	echo "[governance] FaserF Dark theme opted out (AGY_FASERF_THEME=false); skipping download and default."
fi

# 3. Initialize tokrim (tkr) auto-rewrite hook & rules for Antigravity CLI
if command -v tkr >/dev/null 2>&1; then
	tkr init --agy --hook --yes >/dev/null 2>&1 || echo "[governance] Warning: tkr init --agy --hook failed."
fi

# 4. Install native agy-fleet plugin and remove legacy conflicting skills
FLEET_SRC="/opt/agy-fleet-plugin"
FLEET_DST="${GEMINI_DIR}/config/plugins/agy-fleet"
if [ -d "${FLEET_SRC}" ]; then
	rm -rf "${FLEET_DST}"
	mkdir -p "${FLEET_DST}"
	cp -a "${FLEET_SRC}/." "${FLEET_DST}/"
	chmod +x "${FLEET_DST}/scripts/"*.py 2>/dev/null || true
	echo "[governance] Installed agy-fleet plugin -> ${FLEET_DST}"
fi
for legacy_skill in jules-orchestration paseo-orchestration hermes-agent-acp-skill; do
	if [ -e "${GEMINI_DIR}/config/skills/${legacy_skill}" ]; then
		rm -rf "${GEMINI_DIR}/config/skills/${legacy_skill}"
		echo "[governance] Removed legacy skill: ${legacy_skill}"
	fi
done

# 5. FaserF AGY Vector Memory Plugin (read-only query when DB configured; chat sync strictly opt-in)
install_faserf_memory_plugin() {
	local mem_dst="${GEMINI_DIR}/config/plugins/faserf-agy-memory"
	if [ -d /opt/faserf-agy-memory ]; then
		rm -rf "${mem_dst}"
		mkdir -p "${mem_dst}"
		cp -a /opt/faserf-agy-memory/. "${mem_dst}/"
		chmod +x "${mem_dst}/scripts/"*.py 2>/dev/null || true
		echo "[governance] Installed bundled faserf-agy-memory plugin -> ${mem_dst}"
		return 0
	fi
	local tmp_dir rel_json zip_url sums_url expected actual
	tmp_dir="$(mktemp -d)"
	trap 'rm -rf "$tmp_dir"' RETURN
	rel_json=""
	if command -v faserf_github_api_get >/dev/null 2>&1; then
		if [ "$(faserf_github_api_get "/repos/${THEME_REPO}/releases/latest" "${tmp_dir}/mem_rel.json" "" 15 2>/dev/null || echo "000")" = "200" ]; then
			rel_json="$(cat "${tmp_dir}/mem_rel.json")"
		fi
	else
		rel_json="$(curl -fsSL --max-time 15 -H "Accept: application/vnd.github+json" \
			"https://api.github.com/repos/${THEME_REPO}/releases/latest" 2>/dev/null || true)"
	fi
	[ -n "$rel_json" ] || return 1
	zip_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "faserf-agy-memory.zip") | .browser_download_url' | head -n1)"
	sums_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "SHA256SUMS.txt") | .browser_download_url' | head -n1)"
	[ -n "$zip_url" ] || return 1
	curl -fsSL --max-time 30 "$zip_url" -o "${tmp_dir}/faserf-agy-memory.zip" || return 1
	if [ -n "$sums_url" ]; then
		curl -fsSL --max-time 15 "$sums_url" -o "${tmp_dir}/SHA256SUMS.txt" || return 1
		expected="$(awk '$2 ~ /faserf-agy-memory\.zip$/ { print $1 }' "${tmp_dir}/SHA256SUMS.txt" | head -n1)"
		if [ -n "$expected" ]; then
			actual="$(sha256sum "${tmp_dir}/faserf-agy-memory.zip" | awk '{ print $1 }')"
			if [ "$expected" != "$actual" ]; then
				echo "[governance] faserf-agy-memory SHA-256 mismatch; keeping existing plugin." >&2
				return 1
			fi
		fi
	fi
	rm -rf "${mem_dst}"
	mkdir -p "${mem_dst}"
	unzip -qo "${tmp_dir}/faserf-agy-memory.zip" -d "${mem_dst}"
	chmod +x "${mem_dst}/scripts/"*.py 2>/dev/null || true
	echo "[governance] Updated faserf-agy-memory plugin -> ${mem_dst}"
}
install_faserf_memory_plugin || echo "[governance] faserf-agy-memory release not yet published; skipping."

if [ "${ENABLE_OFFLOAD}" = "true" ]; then
	install_faserf_offload || echo "[governance] Warning: faserf-agy-offload install skipped (offline or unavailable)."
else
	echo "[governance] faserf-agy-offload opted out (AGY_FASERF_OFFLOAD=false)."
fi

# 6. Sanitize YAML frontmatter in all rules/*.md (prevents !!seq -> string parse errors)
if command -v python3 >/dev/null 2>&1 && [ -d "${GEMINI_DIR}/config/rules" ]; then
	python3 - "${GEMINI_DIR}/config/rules" <<'PYEOF' || true
from pathlib import Path
import sys
root = Path(sys.argv[1])
keys = {"trigger", "description", "globs", "glob", "paths", "name", "alwaysApply"}
for p in sorted(root.rglob("*.md")):
    txt = p.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
    if not txt.startswith("---\n"):
        continue
    end = txt.find("\n---", 4)
    if end == -1:
        continue
    hdr, body = txt[4:end].split("\n"), txt[end + 4:]
    out, changed, i = [], False, 0
    while i < len(hdr):
        raw = hdr[i]
        if ":" in raw and not raw.startswith((" ", "\t", "-")):
            k, v = raw.split(":", 1)
            kc, vc = k.strip(), v.strip()
            if kc in keys and vc.startswith("[") and vc.endswith("]"):
                items = [x.strip().strip("\"'") for x in vc[1:-1].split(",") if x.strip()]
                out.append(f'{kc}: "{", ".join(items)}"')
                changed, i = True, i + 1
                continue
            if kc in keys and not vc:
                j, items = i + 1, []
                while j < len(hdr) and (hdr[j].startswith((" ", "\t")) or hdr[j].strip().startswith("- ")):
                    sub = hdr[j].strip()
                    if sub.startswith("- "):
                        items.append(sub[2:].strip().strip("\"'"))
                    j += 1
                if items:
                    out.append(f'{kc}: "{", ".join(items)}"')
                    changed, i = True, j
                    continue
        out.append(raw)
        i += 1
    if changed:
        p.write_text("---\n" + "\n".join(out) + "\n---" + body, encoding="utf-8")
PYEOF
fi
