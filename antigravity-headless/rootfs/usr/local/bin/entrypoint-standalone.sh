#!/usr/bin/env bash
set -euo pipefail

mkdir -p /root/.gemini/config/plugins/apt-package-persistence/rules /root/workspaces
ln -sfn /root/workspaces /root/GitHub

if [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
fi

cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF

rm -f /var/run/crond.pid /run/crond.pid
cron || true

python3 /usr/local/bin/agy-status-server.py >/var/log/agy-status-server.log 2>&1 &

if [ "${AUTO_START_REMOTE_CONTROL:-true}" = "true" ]; then
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
fi

echo "[antigravity-headless] Standalone container started (node=${AGY_NODE:-standalone}, status=:8091)"
exec tail -f /dev/null
