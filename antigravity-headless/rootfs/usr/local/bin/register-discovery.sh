#!/usr/bin/env bash
# Register agy_headless discovery service with Home Assistant Supervisor
set -euo pipefail

SUP_SOCK="${SUPERVISOR_SOCKET:-/run/supervisor/api/supervisor.sock}"
if [ ! -S "${SUP_SOCK}" ] && [ -z "${SUPERVISOR_TOKEN:-}" ]; then
	exit 0
fi

HOST_NAME="$(hostname)"
PAYLOAD=$(jq -nc --arg host "${HOST_NAME}" --arg status_url "http://${HOST_NAME}:7681/status" '{service: "agy_headless", config: {host: $host, port: 7681, slug: "antigravity-headless", status_url: $status_url}}')

CURL_ARGS=(-fsSL -X POST -H "Content-Type: application/json" -d "${PAYLOAD}")
if [ -S "${SUP_SOCK}" ]; then
	CURL_ARGS+=(--unix-socket "${SUP_SOCK}")
else
	CURL_ARGS+=(-H "Authorization: Bearer ${SUPERVISOR_TOKEN}")
fi

for _ in 1 2 3; do
	if curl "${CURL_ARGS[@]}" "http://supervisor/discovery" >/dev/null 2>&1; then
		echo "[discovery] Registered agy_headless discovery with Supervisor (host=${HOST_NAME})"
		exit 0
	fi
	sleep 2
done
echo "[discovery] Warning: could not register Supervisor discovery"
