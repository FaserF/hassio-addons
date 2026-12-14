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

if [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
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

python3 -u /usr/local/bin/agy-status-server.py &

if [ "${AUTO_START_REMOTE_CONTROL:-true}" = "true" ]; then
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
else
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash"
fi

echo "[antigravity-headless] Standalone container started (node=${AGY_NODE:-standalone}, status=:8091, terminal=:7681, log_level=${LOG_LEVEL})"
exec ttyd -W -p 7681 -d "${TTYD_LOG_LEVEL}" -t titleFixed="Antigravity Headless" /usr/local/bin/agy-attach
