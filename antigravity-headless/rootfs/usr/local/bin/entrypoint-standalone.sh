#!/usr/bin/env bash
set -euo pipefail

LOG_LEVEL="$(echo "${LOG_LEVEL:-info}" | tr '[:upper:]' '[:lower:]')"
case "${LOG_LEVEL}" in
trace | debug) TTYD_LOG_LEVEL="7" ;;
info | notice) TTYD_LOG_LEVEL="3" ;;
*) TTYD_LOG_LEVEL="1" ;;
esac
export AGY_LOG_LEVEL="${LOG_LEVEL}"
export AGY_AUTO_RESUME="${AGY_AUTO_RESUME:-true}"

mkdir -p /root/.gemini/config/plugins/apt-package-persistence/rules /root/workspaces
if [ ! -e /root/GitHub ]; then
	ln -sfn /root/workspaces /root/GitHub
fi

# Seed blx10/AGY-Context-Plugin (tui/context-tui)
CTX_SRC="/usr/local/share/antigravity/plugins/context-tui"
CTX_DST="/root/.gemini/config/plugins/context-tui"
if [ -d "${CTX_SRC}" ]; then
	mkdir -p "${CTX_DST}"
	cp -af "${CTX_SRC}/." "${CTX_DST}/"
fi

# Configure agy CLI statusLine if not already configured
CLI_SETTINGS="/root/.gemini/antigravity-cli/settings.json"
if [ -d "${CTX_DST}" ] && [ ! -f "${CLI_SETTINGS}" ]; then
	mkdir -p "$(dirname "${CLI_SETTINGS}")"
	RUNTIME_BIN="$(command -v bun || command -v node || true)"
	if [ -n "${RUNTIME_BIN}" ]; then
		jq -nc --arg cmd "${RUNTIME_BIN} ${CTX_DST}/bin/context-tui.mjs --statusline" \
			'{statusLine: {command: $cmd, stack_with_default: true}}' >"${CLI_SETTINGS}"
	fi
fi

# Install/update zackruce/antigravity-token-guard (hooks, bin/*.py, GEMINI.md; preserve AGY-Context-Plugin statusLine)
ATG_SRC="/usr/local/share/antigravity/antigravity-token-guard"
if [ -f "${ATG_SRC}/install.py" ]; then
	python3 "${ATG_SRC}/install.py" --target /root/.gemini --no-statusline --skip-tests >/dev/null 2>&1 || echo "[entrypoint] Warning: antigravity-token-guard install failed"
fi

if [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
fi

if [ -f "${ATG_SRC}/GEMINI.md" ] && [ -f /root/.gemini/GEMINI.md ]; then
	if ! cmp -s "${ATG_SRC}/GEMINI.md" /root/.gemini/GEMINI.md; then
		mkdir -p /root/.gemini/config/rules
		cp -f "${ATG_SRC}/GEMINI.md" /root/.gemini/config/rules/token-guard.md
	else
		rm -f /root/.gemini/config/rules/token-guard.md
	fi
fi

if [ ! -f /root/.gitconfig ]; then
	cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF
fi

rm -f /var/run/crond.pid /run/crond.pid
cron || true

export AGY_WORK_DIR="${AGY_WORK_DIR:-/root/workspaces}"
export AGY_ENABLE_TERMINAL="${AGY_ENABLE_TERMINAL:-true}"
export AGY_GEMINI_DIR="/root/.gemini"

if [ -x /usr/local/bin/setup-ha-harness.sh ]; then
	/usr/local/bin/setup-ha-harness.sh || echo "[entrypoint] Warning: setup-ha-harness.sh failed"
fi
# shellcheck disable=SC1091
[ -f /etc/profile.d/antigravity-ha.sh ] && source /etc/profile.d/antigravity-ha.sh

python3 -u /usr/local/bin/agy-status-server.py &

if [ "${AUTO_START_REMOTE_CONTROL:-false}" = "true" ]; then
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
fi

if [ "${AGY_ENABLE_TERMINAL}" = "true" ]; then
	ttyd -W -i 127.0.0.1 -p 7682 -d "${TTYD_LOG_LEVEL}" -t titleFixed="Antigravity Terminal" /usr/local/bin/terminal-entrypoint &
fi

echo "[antigravity-headless] Standalone container started (node=${AGY_NODE:-standalone}, status=:8091, webui=:7681, log_level=${LOG_LEVEL})"
export PORT=7681
exec python3 -u /opt/antigravity-mobile/server.py
