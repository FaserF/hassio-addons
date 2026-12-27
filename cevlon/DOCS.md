# Cevlon TV OS Add-on

Ultra-minimal **Wayland HDMI TV OS** add-on for Home Assistant OS (`amd64`), reusing the canonical `cevlon-launcher.deb` package.

## Requirements

- Home Assistant OS / Supervised on **x86_64** with Intel/AMD graphics (`/dev/dri/card0`) and HDMI output.
- **Protection Mode OFF** is required for direct DRM/KMS HDMI output (`video: true`, `full_access: true`).
- Optional: USB Bluetooth adapter for wireless keyboards/controllers (otherwise control seamlessly via the **Cevlon Phone Remote `:8765`** or **Home Assistant MQTT/WebSocket**).

## Auto-Provisioning

On start, the add-on automatically writes `/etc/cevlon/bootstrap.json` (`0600`) linking to Home Assistant (`http://supervisor/core` with `SUPERVISOR_TOKEN`) plus your configured `hub_url`, `preset`, and `language`.
