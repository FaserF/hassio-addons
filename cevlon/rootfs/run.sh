#!/bin/bash

# Read options and set bootstrap.json
mkdir -p /etc/cevlon
cat > /etc/cevlon/bootstrap.json <<EOF
{
  "ha_url": "http://supervisor/core",
  "ha_token": "${SUPERVISOR_TOKEN:-}",
  "hub_url": "${HUB_URL:-}",
  "hub_token": "${HUB_TOKEN:-}",
  "preset": "${PRESET:-default}",
  "language": "${LANGUAGE:-auto}",
  "skip_oobe": ${ENABLE_OOBE:-false ? "false" : "true"},
  "allow_lan_companion": true
}
EOF

# Set environment variables
export SKIKO_RENDER_API=OPENGL
export LIBVA_DRIVER_NAME=iHD
export JAVA_TOOL_OPTIONS="-Xmx${MAX_HEAP_MB:-384}m -XX:+UseCompactObjectHeaders"

# Start PipeWire if audio is present
if command -v pipewire &> /dev/null; then
  systemctl --no-block start pipewire
  pactl set-default-sink "$(pactl list short sinks | grep -E '^\s*[0-9]+\s+alsa_output.pci-0000_00_1f.3.analog-stereo' | head -n 1 | awk '{print $2}')"
fi

# Enforce HDMI-only if enabled
if [ "${HDMI_ONLY:-true}" = "true" ]; then
  wlr-randr --output HDMI-A-1 --scale 1 --pos 0,0 --rate 60 --primary
fi

# Execute cevlon-launcher
exec cage -s -- /usr/bin/cevlon-launcher --tv-os --fullscreen --bootstrap=/etc/cevlon/bootstrap.json