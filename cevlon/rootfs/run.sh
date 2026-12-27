#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
set -euo pipefail

OPTIONS_FILE="/data/options.json"
BOOTSTRAP_FILE="/etc/cevlon/bootstrap.json"
mkdir -p /etc/cevlon /data/cevlon

read_opt() {
	local key="$1"
	local fallback="$2"
	if [ -r "$OPTIONS_FILE" ]; then
		jq -r --arg k "$key" --arg d "$fallback" 'if .[$k] == null then $d else (.[$k] | tostring) end' "$OPTIONS_FILE"
	else
		printf '%s' "$fallback"
	fi
}

HUB_URL="$(read_opt hub_url "")"
HUB_TOKEN="$(read_opt hub_token "")"
PRESET="$(read_opt preset "default")"
HDMI_ONLY="$(read_opt hdmi_only "true")"
MAX_HEAP_MB="$(read_opt max_heap_mb "384")"
COMPANION_PORT="$(read_opt companion_port "8765")"
LANGUAGE="$(read_opt language "auto")"
ENABLE_OOBE="$(read_opt enable_oobe "false")"

SKIP_OOBE="true"
[ "$ENABLE_OOBE" = "true" ] && SKIP_OOBE="false"
[ "$LANGUAGE" = "auto" ] && LANGUAGE=""

jq -n \
	--arg hub_url "$HUB_URL" \
	--arg hub_token "$HUB_TOKEN" \
	--arg ha_url "http://supervisor/core" \
	--arg ha_token "${SUPERVISOR_TOKEN:-}" \
	--arg preset "$PRESET" \
	--arg language "$LANGUAGE" \
	--argjson skip_oobe "$SKIP_OOBE" \
	'{
    hub_url: $hub_url,
    hub_token: $hub_token,
    ha_url: $ha_url,
    ha_token: $ha_token,
    preset: $preset,
    language: $language,
    skip_oobe: $skip_oobe,
    allow_lan_companion: true
  }' >"$BOOTSTRAP_FILE"
chmod 0600 "$BOOTSTRAP_FILE"

export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/tmp/xdg-cevlon}"
mkdir -p "$XDG_RUNTIME_DIR"
chmod 0700 "$XDG_RUNTIME_DIR"

export SKIKO_RENDER_API=OPENGL
export LIBVA_DRIVER_NAME=iHD
export JAVA_TOOL_OPTIONS="-Xmx${MAX_HEAP_MB}m -XX:+UseCompactObjectHeaders"
export _JAVA_AWT_WM_NONREPARENTING=1
export WLR_RENDERER_ALLOW_SOFTWARE=1
export WLR_LIBINPUT_NO_DEVICES=1

if [ ! -S /run/seatd.sock ] && [ ! -d /run/systemd/seats ]; then
	export LIBSEAT_BACKEND="${LIBSEAT_BACKEND:-builtin}"
fi

# Log DRM HDMI connectors so display detection (e.g. HDMI-A-2) is visible in add-on logs.
for conn in /sys/class/drm/card*-HDMI-*/status; do
	[ -r "$conn" ] || continue
	echo "[cevlon] DRM $(basename "$(dirname "$conn")"): $(cat "$conn")"
done

if [ -e /dev/dri/card0 ]; then
	export WLR_DRM_DEVICES="${WLR_DRM_DEVICES:-/dev/dri/card0}"
else
	echo "[cevlon] WARNING: /dev/dri/card0 not found (enable Protection Mode OFF & video access). Starting headless Wayland fallback."
	export WLR_BACKENDS=headless
fi

# Start PipeWire directly inside container (no systemd required).
if command -v pipewire >/dev/null 2>&1 && [ -d /dev/snd ]; then
	pipewire >/dev/null 2>&1 &
	sleep 0.4
	if command -v wireplumber >/dev/null 2>&1; then
		wireplumber >/dev/null 2>&1 &
	fi
fi

EXTRA_ARGS=(--tv-os --fullscreen "--bootstrap=${BOOTSTRAP_FILE}" --data-dir /data/cevlon)
[ "$ENABLE_OOBE" = "true" ] && EXTRA_ARGS+=(--oobe)

if [ ! -x /usr/bin/cevlon-launcher ]; then
	echo "[cevlon] ERROR: /usr/bin/cevlon-launcher is not installed in image." >&2
	exit 1
fi

if [ "$HDMI_ONLY" = "true" ] && [ "${WLR_BACKENDS:-}" != "headless" ]; then
	echo "[cevlon] Starting Cevlon TV OS on HDMI (max heap ${MAX_HEAP_MB} MiB, companion :${COMPANION_PORT})..."
fi

exec cage -s -- /usr/bin/cevlon-launcher "${EXTRA_ARGS[@]}"
