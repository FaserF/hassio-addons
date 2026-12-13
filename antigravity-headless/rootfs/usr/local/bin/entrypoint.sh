#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"
GEMINI_DIR="/data/root/.gemini"
WORKSPACE_DIR="/data/workspaces"
mkdir -p "${GEMINI_DIR}/config/plugins/apt-package-persistence/rules" "${WORKSPACE_DIR}"
ln -sfn "${WORKSPACE_DIR}" /root/GitHub

if [ ! -L /root/.gemini ]; then
	rm -rf /root/.gemini
	ln -s "${GEMINI_DIR}" /root/.gemini
fi

AUTO_RC="true"
AUTO_INSTALL_INT="true"
ENABLE_HA_DEV="false"
HA_DEV_PORT="8124"
HA_DEV_DIR="/data/ha-dev-test"

if [ -f "${OPTIONS_FILE}" ]; then
	AUTO_RC="$(jq -r '.auto_start_remote_control // true' "${OPTIONS_FILE}")"
	AUTO_INSTALL_INT="$(jq -r '.auto_install_integration // true' "${OPTIONS_FILE}")"
	ENABLE_HA_DEV="$(jq -r '.enable_ha_dev_instance // false' "${OPTIONS_FILE}")"
	HA_DEV_PORT="$(jq -r '.ha_dev_port // 8124' "${OPTIONS_FILE}")"
	HA_DEV_DIR="$(jq -r '.ha_dev_config_dir // "/data/ha-dev-test"' "${OPTIONS_FILE}")"
	PKGS_FILE="${GEMINI_DIR}/config/plugins/apt-package-persistence/packages.txt"
	touch "${PKGS_FILE}"
	jq -r '.additional_packages[]? // empty' "${OPTIONS_FILE}" | while IFS= read -r pkg; do
		[ -n "${pkg}" ] && ! grep -Fxq "${pkg}" "${PKGS_FILE}" && echo "${pkg}" >>"${PKGS_FILE}"
	done
fi

cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF

if [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
fi

rm -f /var/run/crond.pid /run/crond.pid
cron || true

if [ "${AUTO_INSTALL_INT}" = "true" ] && [ -x /usr/local/bin/install-integration.sh ]; then
	/usr/local/bin/install-integration.sh || echo "[entrypoint] Warning: integration auto-install failed"
fi

if [ -x /usr/local/bin/register-discovery.sh ]; then
	/usr/local/bin/register-discovery.sh || true
fi

if [ "${ENABLE_HA_DEV}" = "true" ]; then
	/usr/local/bin/ha-dev dev-start "${HA_DEV_DIR}" "${HA_DEV_PORT}" || echo "[entrypoint] Warning: HA dev test instance failed to start"
fi

if [ "${AUTO_RC}" = "true" ]; then
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
else
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash"
fi

python3 /usr/local/bin/agy-status-server.py >/var/log/agy-status-server.log 2>&1 &

echo "===================================================================="
echo "Antigravity Headless HA Add-on (Trixie base) started"
echo "HA Dev Tools: ruff, mypy, pytest, yamllint, shellcheck, ha-dev"
echo "Open HA Ingress (ttyd :7681) to attach or sign in."
echo "===================================================================="

exec ttyd -W -p 7681 -t titleFixed="Antigravity Headless" /usr/local/bin/agy-attach
