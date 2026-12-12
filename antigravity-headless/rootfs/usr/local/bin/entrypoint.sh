#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"
GEMINI_DIR="/data/root/.gemini"
WORKSPACE_DIR="/data/workspaces"
mkdir -p "${GEMINI_DIR}/config/plugins/apt-package-persistence/rules" "${WORKSPACE_DIR}"

# Symlink persistent /data/root/.gemini -> /root/.gemini so agy auth & chats survive restarts
if [ ! -L /root/.gemini ]; then
    rm -rf /root/.gemini
    ln -s "${GEMINI_DIR}" /root/.gemini
fi

# Read HA add-on options safely if present
AUTO_RC="true"
if [ -f "${OPTIONS_FILE}" ]; then
    AUTO_RC="$(jq -r '.auto_start_remote_control // true' "${OPTIONS_FILE}")"
    # Persist any configured additional_packages into apt-package-persistence manifest
    PKGS_FILE="${GEMINI_DIR}/config/plugins/apt-package-persistence/packages.txt"
    touch "${PKGS_FILE}"
    jq -r '.additional_packages[]? // empty' "${OPTIONS_FILE}" | while IFS= read -r pkg; do
        [ -n "${pkg}" ] && ! grep -Fxq "${pkg}" "${PKGS_FILE}" && echo "${pkg}" >> "${PKGS_FILE}"
    done
fi

# Apply unified bot git identity
cat <<'EOF' > /root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF

# Sync read-only fleet config if mounted at /opt/antigravity-config
if [ -x /opt/antigravity-config/sync-config.sh ]; then
    /opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
fi

# Start cron daemon for persistent package maintenance
rm -f /var/run/crond.pid /run/crond.pid
cron || true

# Start agy in persistent tmux session 'agy'
if [ "${AUTO_RC}" = "true" ]; then
    tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
else
    tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash"
fi

echo "===================================================================="
echo "Antigravity Headless HA Add-on started (tmux session 'agy')"
echo "Open HA Ingress (ttyd :7681) to attach or sign in."
echo "Container Guardrails: IN_DOCKER=${IN_DOCKER:-1} | AGY_NODE=${AGY_NODE:-ha}"
echo "===================================================================="

# Serve tmux attach over ttyd for Home Assistant Ingress
exec ttyd -W -p 7681 -t titleFixed="Antigravity Headless" /usr/local/bin/agy-attach
