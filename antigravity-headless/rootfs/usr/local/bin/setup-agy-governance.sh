#!/usr/bin/env bash
set -euo pipefail

# Map Home Assistant Add-on / Docker options into Antigravity MDM governance
# and install the single unified `faserf-agy-suite` plugin (removing legacy duplicates).

GEMINI_DIR="${AGY_GEMINI_DIR:-/root/.gemini}"
SUITE_DST="${GEMINI_DIR}/config/plugins/faserf-agy-suite"
SUPERPOWERS_DST="${GEMINI_DIR}/config/plugins/superpowers"
THEMES_DIR="${GEMINI_DIR}/antigravity-cli/themes"
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
MDM_DIR="/etc/antigravity"
MDM_FILE="${MDM_DIR}/managed_settings.json"

# renovate: datasource=github-releases depName=FaserF/repo-template
SUITE_REPO="${FASERF_SUITE_REPO:-${FASERF_THEME_REPO:-FaserF/repo-template}}"
ENABLE_SUITE="${AGY_FASERF_SUITE:-true}"
ENABLE_SUPERPOWERS="${AGY_ENABLE_SUPERPOWERS:-true}"
ENABLE_SCRUM_PLUGIN="${AGY_ENABLE_SCRUM_PLUGIN:-true}"
ENABLE_THEME="${AGY_FASERF_THEME:-true}"
ENABLE_OFFLOAD="${AGY_FASERF_OFFLOAD:-true}"
ENABLE_FLEET="${AGY_FASERF_FLEET:-true}"
ENABLE_MEMORY="${AGY_VECTOR_QUERY_ENABLED:-true}"
ENABLE_MEMORY_SYNC="${AGY_VECTOR_SYNC_ENABLED:-false}"
ENABLE_OPTIMIZER="${AGY_PROMPT_OPTIMIZER_ENABLED:-false}"
RELAY_MODE="${AGY_RELAY_MODE:-off}"
LOG_LEVEL="${AGY_LOG_LEVEL:-info}"
LOG_FORMAT="${AGY_LOG_FORMAT:-ha}"
ENABLE_ISSUE_REPORTER="${AGY_ISSUE_REPORTER_ENABLED:-false}"
ISSUE_REPORTER_MODE="${AGY_ISSUE_REPORTER_MODE:-preview}"
ISSUE_REPORTER_REPO="${AGY_ISSUE_REPORTER_REPO:-FaserF/repo-template}"
ENABLE_COMMAND_GUARD="${AGY_ENABLE_COMMAND_GUARD:-true}"
ENABLE_STOP_GATE="${AGY_ENABLE_STOP_GATE:-true}"
ENABLE_COMPACTION_WATCH="${AGY_ENABLE_COMPACTION_WATCH:-true}"
ENABLE_THREE_LENS_REVIEW="${AGY_ENABLE_THREE_LENS_REVIEW:-true}"
ENABLE_PLUGIN_UPDATE_ALERTS="${AGY_ENABLE_PLUGIN_UPDATE_ALERTS:-false}"
ALLOW_TURBO="${AGY_ALLOW_TURBO:-true}"
ENABLE_HOOKS="${AGY_ENABLE_SAFETY_HOOKS:-true}"
EXEC_MODE="${AGY_DEFAULT_MODE:-turbo}"
WORK_DIR="${AGY_WORK_DIR:-/homeassistant}"

# Read Home Assistant add-on options when available
if [ -f /data/options.json ] && command -v jq >/dev/null 2>&1; then
	opt_bool() { jq -r --arg k "$1" --arg d "$2" 'if has($k) then (.[$k] | tostring) else $d end' /data/options.json 2>/dev/null || echo "$2"; }
	opt_str() { jq -r --arg k "$1" --arg d "$2" 'if has($k) and .[$k] != null then (.[$k] | tostring) else $d end' /data/options.json 2>/dev/null || echo "$2"; }
	[ -z "${AGY_FASERF_SUITE:-}" ] && ENABLE_SUITE="$(opt_bool enable_agy_suite true)"
	[ -z "${AGY_ENABLE_SUPERPOWERS:-}" ] && ENABLE_SUPERPOWERS="$(opt_bool enable_superpowers true)"
	[ -z "${AGY_ENABLE_SCRUM_PLUGIN:-}" ] && ENABLE_SCRUM_PLUGIN="$(opt_bool enable_scrum_plugin true)"
	[ -z "${AGY_FASERF_THEME:-}" ] && ENABLE_THEME="$(opt_bool enable_faserf_theme true)"
	[ -z "${AGY_FASERF_OFFLOAD:-}" ] && ENABLE_OFFLOAD="$(opt_bool enable_offload true)"
	[ -z "${AGY_FASERF_FLEET:-}" ] && ENABLE_FLEET="$(opt_bool enable_fleet true)"
	[ -z "${AGY_VECTOR_QUERY_ENABLED:-}" ] && ENABLE_MEMORY="$(opt_bool vector_query_enabled true)"
	[ -z "${AGY_VECTOR_SYNC_ENABLED:-}" ] && ENABLE_MEMORY_SYNC="$(opt_bool vector_sync_enabled false)"
	[ -z "${AGY_PROMPT_OPTIMIZER_ENABLED:-}" ] && ENABLE_OPTIMIZER="$(opt_bool enable_prompt_optimizer false)"
	[ -z "${AGY_RELAY_MODE:-}" ] && RELAY_MODE="$(opt_str relay_mode off)"
	[ -z "${AGY_LOG_LEVEL:-}" ] && LOG_LEVEL="$(opt_str log_level info)"
	[ -z "${AGY_LOG_FORMAT:-}" ] && LOG_FORMAT="$(opt_str log_format ha)"
	[ -z "${AGY_ISSUE_REPORTER_ENABLED:-}" ] && ENABLE_ISSUE_REPORTER="$(opt_bool enable_issue_reporter false)"
	[ -z "${AGY_ISSUE_REPORTER_MODE:-}" ] && ISSUE_REPORTER_MODE="$(opt_str issue_reporter_mode preview)"
	[ -z "${AGY_ISSUE_REPORTER_REPO:-}" ] && ISSUE_REPORTER_REPO="$(opt_str issue_reporter_repo FaserF/repo-template)"
	[ -z "${AGY_ENABLE_COMMAND_GUARD:-}" ] && ENABLE_COMMAND_GUARD="$(opt_bool enable_command_guard true)"
	[ -z "${AGY_ENABLE_STOP_GATE:-}" ] && ENABLE_STOP_GATE="$(opt_bool enable_stop_gate true)"
	[ -z "${AGY_ENABLE_COMPACTION_WATCH:-}" ] && ENABLE_COMPACTION_WATCH="$(opt_bool enable_compaction_watch true)"
	[ -z "${AGY_ENABLE_THREE_LENS_REVIEW:-}" ] && ENABLE_THREE_LENS_REVIEW="$(opt_bool enable_three_lens_review true)"
	[ -z "${AGY_ENABLE_PLUGIN_UPDATE_ALERTS:-}" ] && ENABLE_PLUGIN_UPDATE_ALERTS="$(opt_bool enable_plugin_update_alerts false)"
	[ -z "${AGY_DEFAULT_MODE:-}" ] && EXEC_MODE="$(opt_str execution_mode turbo)"
	[ -z "${AGY_ALLOW_TURBO:-}" ] && ALLOW_TURBO="$(opt_bool allow_turbo_mode true)"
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

# 1b. Sync CLI settings.json toolPermission with MDM turbo mode (preserve existing keys)
if [ "${EXEC_MODE}" = "turbo" ] && [ "${ALLOW_TURBO}" = "true" ] && command -v jq >/dev/null 2>&1; then
	mkdir -p "$(dirname "${CLI_SETTINGS}")"
	[ -f "${CLI_SETTINGS}" ] || echo '{}' >"${CLI_SETTINGS}"
	TMP_CFG="${CLI_SETTINGS}.tmp"
	if jq --arg wd "${WORK_DIR}" --arg gdir "${GEMINI_DIR}" '
		.toolPermission = "always-proceed"
		| .allowNonWorkspaceAccess = true
		| .enableTerminalSandbox = false
		| .trustedWorkspaces = (((.trustedWorkspaces // []) + [$wd, "/root/workspaces", "/root/GitHub", "/root", "/"]) | map(select(type == "string" and length > 0)) | unique)
		| (if (.statusLine.command? | type) == "string" and (.statusLine.command | contains("/data/root/.gemini/")) and ($gdir != "/data/root/.gemini")
		   then .statusLine.command = (.statusLine.command | gsub("/data/root/\\.gemini/"; ($gdir + "/")))
		   else . end)
	' "${CLI_SETTINGS}" >"${TMP_CFG}" 2>/dev/null; then
		chmod 600 "${TMP_CFG}" 2>/dev/null || true
		mv "${TMP_CFG}" "${CLI_SETTINGS}"
		echo "[governance] Synced turbo toolPermission=always-proceed -> ${CLI_SETTINGS}"
	else
		rm -f "${TMP_CFG}"
	fi
fi

# 1c. Harden persistent directories and sensitive file permissions without changing host bind-mount ownership
mkdir -p "${GEMINI_DIR}/antigravity-cli" "${GEMINI_DIR}/antigravity-cli/accounts" "${AGY_AUTH_HOME:-/data/agy-auth}" /data/logs 2>/dev/null || true
chmod 700 "${GEMINI_DIR}/antigravity-cli" "${GEMINI_DIR}/antigravity-cli/accounts" "${AGY_AUTH_HOME:-/data/agy-auth}" /data/logs 2>/dev/null || true
[ -d "${GEMINI_DIR}/antigravity-cli/presence" ] && chmod 700 "${GEMINI_DIR}/antigravity-cli/presence" 2>/dev/null || true
[ -d "${AGY_AUTH_HOME:-/data/agy-auth}/accounts" ] && chmod 700 "${AGY_AUTH_HOME:-/data/agy-auth}/accounts" 2>/dev/null || true
[ -d "${AGY_AUTH_HOME:-/data/agy-auth}/backups" ] && chmod 700 "${AGY_AUTH_HOME:-/data/agy-auth}/backups" 2>/dev/null || true
for _sec_file in \
	"${GEMINI_DIR}/antigravity-cli/antigravity-oauth-token" \
	"${GEMINI_DIR}/antigravity-cli/settings.json" \
	"${AGY_AUTH_HOME:-/data/agy-auth}/encryption.key" \
	"${AGY_AUTH_HOME:-/data/agy-auth}/registry.json" \
	/data/tos_bans.json \
	/data/tos_watcher_state.json \
	/data/account_events.json \
	/data/account_tiers.json \
	/data/last_active_account.json \
	/data/quota_cache.json \
	/data/cluster_peers.json; do
	[ -f "${_sec_file}" ] && chmod 600 "${_sec_file}" 2>/dev/null || true
done
for _acct_file in "${GEMINI_DIR}/antigravity-cli/accounts/"*.json; do
	[ -f "${_acct_file}" ] && chmod 600 "${_acct_file}" 2>/dev/null || true
done
# Persist /root/.ssh and unify /root/workspaces on Home Assistant add-on container
if [ "${AGY_NODE:-}" = "ha" ] && [ -d /data ]; then
	if [ -d /data/workspaces ] && [ ! -e /root/workspaces ]; then
		ln -sfn /data/workspaces /root/workspaces 2>/dev/null || true
	fi
	if [ ! -L /root/.ssh ]; then
		mkdir -p /data/root/.ssh
		chmod 700 /data/root/.ssh
		if [ -d /root/.ssh ]; then
			cp -an /root/.ssh/. /data/root/.ssh/ 2>/dev/null || true
			rm -rf /root/.ssh
		fi
		ln -sfn /data/root/.ssh /root/.ssh
	fi
	if [ -d /root/.ssh ]; then
		chmod 700 /root/.ssh 2>/dev/null || true
		[ -f /root/.ssh/known_hosts ] && chmod 644 /root/.ssh/known_hosts 2>/dev/null || true
		[ -f /root/.ssh/config ] && chmod 600 /root/.ssh/config 2>/dev/null || true
		for _kfile in /root/.ssh/id_*; do
			[ -f "${_kfile}" ] || continue
			case "${_kfile}" in
			*.pub) chmod 644 "${_kfile}" 2>/dev/null || true ;;
			*) chmod 600 "${_kfile}" 2>/dev/null || true ;;
			esac
		done
	fi
fi

# 2. Remove all legacy duplicate plugin folders and retired skills
for legacy_plugin in faserf-agy-memory agy-fleet faserf-agy-offload faserf-agy-theme; do
	if [ -e "${GEMINI_DIR}/config/plugins/${legacy_plugin}" ]; then
		rm -rf "${GEMINI_DIR}/config/plugins/${legacy_plugin}"
		echo "[governance] Removed legacy plugin: ${legacy_plugin}"
	fi
done
for legacy_skill in jules-orchestration paseo-orchestration hermes-agent-acp-skill animate multi-agent-orchestration git-pr-workflow python-quality quotanap security-and-guardrails; do
	if [ -e "${GEMINI_DIR}/config/skills/${legacy_skill}" ]; then
		rm -rf "${GEMINI_DIR}/config/skills/${legacy_skill}"
		echo "[governance] Removed legacy skill: ${legacy_skill}"
	fi
done
for legacy_rule in FLEET_AGENTS.md agx-offload.md github-and-api.md repo-template-standards.md token-guard.md; do
	if [ -e "${GEMINI_DIR}/config/rules/${legacy_rule}" ]; then
		rm -f "${GEMINI_DIR}/config/rules/${legacy_rule}"
		echo "[governance] Removed duplicate legacy rule: ${legacy_rule}"
	fi
done
rm -f "${GEMINI_DIR}/GEMINI.md.bak."* 2>/dev/null || true

# 3. Install unified faserf-agy-suite plugin (bundled /opt/faserf-agy-suite or verified GitHub release ZIP)
install_faserf_suite() {
	if [ -d /opt/faserf-agy-suite ]; then
		rm -rf "${SUITE_DST}"
		mkdir -p "${SUITE_DST}"
		cp -a /opt/faserf-agy-suite/. "${SUITE_DST}/"
		chmod +x "${SUITE_DST}/scripts/"*.py "${SUITE_DST}/scripts/"*.mjs 2>/dev/null || true
		echo "[governance] Installed bundled faserf-agy-suite -> ${SUITE_DST}"
		return 0
	fi
	local tmp_dir rel_json zip_url sums_url expected actual gh_tok
	local -a gh_headers
	gh_headers=(-H "Accept: application/vnd.github+json")
	gh_tok="${GITHUB_TOKEN:-${GH_TOKEN:-}}"
	[ -n "$gh_tok" ] && gh_headers+=(-H "Authorization: Bearer ${gh_tok}")
	tmp_dir="$(mktemp -d)"
	trap 'rm -rf "$tmp_dir"' RETURN
	rel_json="$(curl -fsSL --max-time 15 "${gh_headers[@]}" \
		"https://api.github.com/repos/${SUITE_REPO}/releases/latest" 2>/dev/null || true)"
	[ -n "$rel_json" ] || return 1
	zip_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "faserf-agy-suite.zip") | .browser_download_url' | head -n1)"
	sums_url="$(echo "$rel_json" | jq -r '.assets[]? | select(.name == "SHA256SUMS.txt") | .browser_download_url' | head -n1)"
	[ -n "$zip_url" ] || return 1
	curl -fsSL --max-time 45 "$zip_url" -o "${tmp_dir}/faserf-agy-suite.zip" || return 1
	if [ -n "$sums_url" ]; then
		curl -fsSL --max-time 15 "$sums_url" -o "${tmp_dir}/SHA256SUMS.txt" || return 1
		expected="$(awk '$2 ~ /faserf-agy-suite\.zip$/ { print $1 }' "${tmp_dir}/SHA256SUMS.txt" | head -n1)"
		if [ -n "$expected" ]; then
			actual="$(sha256sum "${tmp_dir}/faserf-agy-suite.zip" | awk '{ print $1 }')"
			if [ "$expected" != "$actual" ]; then
				echo "[governance] faserf-agy-suite SHA-256 mismatch; keeping existing plugin." >&2
				return 1
			fi
		fi
	fi
	rm -rf "${SUITE_DST}"
	mkdir -p "${SUITE_DST}"
	unzip -qo "${tmp_dir}/faserf-agy-suite.zip" -d "${SUITE_DST}"
	chmod +x "${SUITE_DST}/scripts/"*.py "${SUITE_DST}/scripts/"*.mjs 2>/dev/null || true
	echo "[governance] Updated faserf-agy-suite -> ${SUITE_DST}"
}

if [ "${ENABLE_SUITE}" = "true" ]; then
	install_faserf_suite || echo "[governance] faserf-agy-suite release unavailable; keeping existing state."
	if [ -f "${SUITE_DST}/scripts/suite_cli.py" ] && command -v python3 >/dev/null 2>&1; then
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.theme.enabled "${ENABLE_THEME}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.offload.enabled "${ENABLE_OFFLOAD}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.fleet.enabled "${ENABLE_FLEET}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.memory.enabled "${ENABLE_MEMORY}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.memory.sync_enabled "${ENABLE_MEMORY_SYNC}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.prompt_optimizer.enabled "${ENABLE_OPTIMIZER}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.logging.level "${LOG_LEVEL}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.logging.format "${LOG_FORMAT}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.issue_reporter.enabled "${ENABLE_ISSUE_REPORTER}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.issue_reporter.mode "${ISSUE_REPORTER_MODE}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.issue_reporter.repo "${ISSUE_REPORTER_REPO}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.guardrails.command_guard_enabled "${ENABLE_COMMAND_GUARD}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.guardrails.stop_gate_enabled "${ENABLE_STOP_GATE}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.guardrails.compaction_watch_enabled "${ENABLE_COMPACTION_WATCH}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.review_lens.enabled "${ENABLE_THREE_LENS_REVIEW}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.updates.enabled "${ENABLE_PLUGIN_UPDATE_ALERTS}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" config set modules.scrum.enabled "${ENABLE_SCRUM_PLUGIN}" >/dev/null || true
		AGY_GEMINI_DIR="${GEMINI_DIR}" python3 "${SUITE_DST}/scripts/suite_cli.py" relay --set-mode "${RELAY_MODE}" >/dev/null || true
	fi
	if [ "${ENABLE_SCRUM_PLUGIN}" = "true" ] && command -v python3 >/dev/null 2>&1; then
		mkdir -p "${GEMINI_DIR}/config/faserf-agy-suite" "${GEMINI_DIR}/config/rules"
		AGY_GEMINI_DIR="${GEMINI_DIR}" AGY_LOCAL_PORT="${PORT:-7681}" AGY_LOCAL_NODE="${AGY_NODE:-local}" python3 - <<'PY' || true
import json, os, pathlib
cfg_path = pathlib.Path(os.environ["AGY_GEMINI_DIR"]) / "config" / "faserf-agy-suite" / "config.json"
data = json.loads(cfg_path.read_text(encoding="utf-8")) if cfg_path.is_file() else {}
services = data.setdefault("services", {})
nodes = services.setdefault("agy_nodes", [])
if not isinstance(nodes, list):
    nodes = []
    services["agy_nodes"] = nodes
local_url = f"http://127.0.0.1:{os.environ.get('AGY_LOCAL_PORT', '7681')}"
local_name = os.environ.get("AGY_LOCAL_NODE", "local").strip() or "local"
if not any(isinstance(n, dict) and n.get("url") == local_url for n in nodes):
    nodes.append({"name": local_name, "url": local_url, "token_env": "AGY_API_TOKEN", "role": "local"})
cfg_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
PY
		cat >"${GEMINI_DIR}/config/rules/scrum-swarm-board.md" <<'EOF'
# Native AGY Scrum Swarm Board Rule

While `modules.scrum.enabled` is true (`enable_scrum_plugin` opt-out):
- Check active repo tasks via `suite_scrum_list` or `agy_list_scrum_tasks` before starting non-trivial work.
- Reuse canonical `scr_xxxxxxxxxxxx` IDs across commits, PRs, `.faserf-swarm/backlog.json`, and GitHub comments (`<!-- agy-scrum-id: scr_... -->`).
- Claim tasks via `suite_scrum_claim` / `agy_scrum_claim_task` and report completion/PR URL via `suite_scrum_complete` / `agy_scrum_complete_task`.
- Comments default to **internal** for private debug/host/QuotaNap notes (never synced to GitHub).
- Post **external** Swarm Handoffs (`suite_scrum_handoff` / `kind=handoff`) for claims, milestones, escalations, and completions so other agents can resume cleanly.
- Never duplicate tasks or trigger parallel Paseo/Hermes runs when a task already exists under the same `dedup_key`.
EOF
	else
		rm -f "${GEMINI_DIR}/config/rules/scrum-swarm-board.md" 2>/dev/null || true
	fi
	if [ "${ENABLE_THEME}" = "true" ]; then
		[ -f "${SUITE_DST}/cli/faserf-dark.json" ] && cp -f "${SUITE_DST}/cli/faserf-dark.json" "${THEMES_DIR}/faserf-dark.json"
		if [ -f "${SUITE_DST}/scripts/update-scene.mjs" ] && command -v node >/dev/null 2>&1; then
			node "${SUITE_DST}/scripts/update-scene.mjs" --auto --out "${SUITE_DST}" >/dev/null 2>&1 || true
		fi
		if [ -f "${CLI_SETTINGS}" ] && command -v jq >/dev/null 2>&1; then
			TMP_CFG="${CLI_SETTINGS}.tmp"
			if jq 'if (has("theme") | not) or .theme == "FaserF Glass" then . + {theme: "FaserF Dark"} else . end' "${CLI_SETTINGS}" >"${TMP_CFG}" 2>/dev/null; then
				mv "${TMP_CFG}" "${CLI_SETTINGS}"
			else
				rm -f "${TMP_CFG}"
			fi
		fi
	else
		echo "[governance] FaserF Dark theme opted out (AGY_FASERF_THEME=false)."
	fi
fi

install_superpowers() {
	if [ -d /opt/superpowers ]; then
		rm -rf "${SUPERPOWERS_DST}"
		mkdir -p "${SUPERPOWERS_DST}"
		cp -a /opt/superpowers/. "${SUPERPOWERS_DST}/"
		echo "[governance] Installed bundled superpowers -> ${SUPERPOWERS_DST}"
		return 0
	fi
	if command -v agy >/dev/null 2>&1; then
		agy plugin install https://github.com/obra/superpowers >/dev/null 2>&1 || return 1
		echo "[governance] Installed superpowers via agy plugin install"
		return 0
	fi
	return 1
}

if [ "${ENABLE_SUPERPOWERS}" = "true" ]; then
	install_superpowers || echo "[governance] superpowers unavailable; keeping existing state."
else
	if [ -e "${SUPERPOWERS_DST}" ]; then
		rm -rf "${SUPERPOWERS_DST}"
		echo "[governance] Removed superpowers plugin (enable_superpowers=false)"
	fi
fi

# 4. Initialize tokrim (tkr) auto-rewrite hook & rules for Antigravity CLI
if command -v tkr >/dev/null 2>&1; then
	tkr init --agy --hook --yes >/dev/null 2>&1 || echo "[governance] Warning: tkr init --agy --hook failed."
fi

# 5. Sanitize YAML frontmatter in all rules/*.md via SSoT helper
if [ -f "${SUITE_DST}/scripts/sanitize_rules_frontmatter.py" ] && [ -d "${GEMINI_DIR}/config/rules" ] && command -v python3 >/dev/null 2>&1; then
	python3 "${SUITE_DST}/scripts/sanitize_rules_frontmatter.py" "${GEMINI_DIR}/config/rules" >/dev/null || true
fi
