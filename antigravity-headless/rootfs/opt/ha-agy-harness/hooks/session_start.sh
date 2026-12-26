#!/usr/bin/env bash
# ==============================================================================
# session_start.sh — Antigravity SessionStart Hook
# Reports accurate runtime topology (Home Assistant Supervisor OR standalone
# Docker host node with mounted paths) and warms HA entity cache when present.
# ==============================================================================

cat >/dev/null || true

if [ -f /etc/profile.d/antigravity-ha.sh ]; then
	# shellcheck disable=SC1091
	source /etc/profile.d/antigravity-ha.sh 2>/dev/null || true
fi

NODE_NAME="${AGY_NODE:-$(hostname 2>/dev/null || echo unknown)}"
HOST_LABEL="${AGY_REMOTE_NAME:-$(hostname 2>/dev/null || echo local)}"
IN_DOCKER_FLAG="${IN_DOCKER:-0}"
RUNTIME="native host"
if [ "${IN_DOCKER_FLAG}" = "1" ] || [ "${IN_DOCKER_FLAG}" = "true" ] || [ -f /.dockerenv ]; then
	RUNTIME="Docker container"
fi

MOUNT_SUMMARY=""
if [ -r /proc/self/mountinfo ]; then
	MOUNT_SUMMARY=$(awk '
		$5 == "/root/GitHub" || $5 == "/root/workspaces" || $5 == "/root/.gemini" ||
		$5 == "/opt/antigravity-config" || $5 ~ /^\/(host(\/(opt|etc|var|home|root))?$|hostfs$|mnt\/host$|rootfs$)/ {
			if (!seen[$5]++) {
				mode = ($6 ~ /(^|,)rw(,|$)/) ? "rw" : "ro"
				printf "%s%s(%s)", (n++ ? ", " : ""), $5, mode
			}
		}
	' /proc/self/mountinfo 2>/dev/null || true)
fi
[ -S /var/run/docker.sock ] && MOUNT_SUMMARY="${MOUNT_SUMMARY:+${MOUNT_SUMMARY}, }docker.sock(rw)"
[ -z "${MOUNT_SUMMARY}" ] && MOUNT_SUMMARY="none"

if [ -n "${SUPERVISOR_TOKEN:-}" ]; then
	HA_VERSION=$(curl -fsSL -m 3 -K <(printf 'header = "Authorization: Bearer %s"\n' "${SUPERVISOR_TOKEN}") http://supervisor/core/api/config 2>/dev/null | jq -r '.version // "unknown"' 2>/dev/null || echo "unknown")
	CACHE_FILE="${HA_CACHE_FILE:-/tmp/ha_entity_cache.tsv}"
	RAW_STATES=$(curl -fsSL -m 4 -K <(printf 'header = "Authorization: Bearer %s"\n' "${SUPERVISOR_TOKEN}") http://supervisor/core/api/states 2>/dev/null || echo "[]")
	ENTITY_COUNT=$(echo "${RAW_STATES}" | jq 'length' 2>/dev/null || echo "unknown")
	if [ "${ENTITY_COUNT}" != "unknown" ] && [ "${ENTITY_COUNT}" -gt 0 ]; then
		echo "${RAW_STATES}" | jq -r '.[] | "\(.entity_id)\t\(.state)\t\(.attributes.friendly_name // "")"' 2>/dev/null >"${CACHE_FILE}.tmp" && mv -f "${CACHE_FILE}.tmp" "${CACHE_FILE}" 2>/dev/null || true
		touch -t 200001010000 "${CACHE_FILE}" 2>/dev/null || true
	fi
	HA_CONF_DIR="/homeassistant"
	[ ! -d "${HA_CONF_DIR}" ] && [ -d "/config" ] && HA_CONF_DIR="/config"
	MSG="[SELF-HOST TOPOLOGY] ${RUNTIME} on '${NODE_NAME}' (${HOST_LABEL}). Mounts: ${MOUNT_SUMMARY}. Connected to Home Assistant Supervisor (Core: ${HA_VERSION}, Entities: ${ENTITY_COUNT}, Config Dir: ${HA_CONF_DIR}). Use 'ha-api states --compact <filter>', 'ha-api toggle <entity_id>', 'ha-api quick-call <domain.svc> [entity_id]', 'ha-api logs --tail 30 --level error'."
else
	MSG="[SELF-HOST TOPOLOGY] Running as ${RUNTIME} on host '${NODE_NAME}' (${HOST_LABEL}). Mounts: ${MOUNT_SUMMARY}. Standalone node (no local HA Supervisor). NEVER SSH or route via Tailnet to self-node '${NODE_NAME}' — execute commands locally (or via mounted paths / local docker.sock)."
fi

jq -n --arg msg "${MSG}" '{
  injectSteps: [
    {
      systemMessage: {
        systemMessage: $msg
      }
    }
  ]
}'
