#!/usr/bin/env bash
# Register agy_headless discovery service with Home Assistant Supervisor
set -euo pipefail

[ -n "${SUPERVISOR_TOKEN:-}" ] || exit 0
HOST_NAME="$(hostname)"
PAYLOAD=$(jq -nc --arg host "${HOST_NAME}" --arg status_url "http://${HOST_NAME}:8091/status" '{service: "agy_headless", config: {host: $host, port: 7681, slug: "antigravity-headless", status_url: $status_url}}')

for _ in 1 2 3; do
	if curl -fsSL -X POST -H "Authorization: Bearer ${SUPERVISOR_TOKEN}" -H "Content-Type: application/json" -d "${PAYLOAD}" "http://supervisor/discovery" >/dev/null 2>&1; then
		echo "[discovery] Registered agy_headless discovery with Supervisor (host=${HOST_NAME})"
		exit 0
	fi
	sleep 2
done
echo "[discovery] Warning: could not register Supervisor discovery"
