# Changelog

## 1.0.0

- Initial SemVer release of **Revera Media Hub** (`media-hub`).
- Built on shared `ha_addon_base` FastAPI foundation with HA `2026.12.2` `X-Forwarded-Prefix` Ingress middleware and Supervisor auto-discovery.
- Added synchronous QuickJS extension runtime supporting Revera/Orpheon `API.md`, legacy MySpoti manifests, `UI-LOOKS.md`, `sources.race`, and `blowfish-cbc-pattern` transforms.
- Added Xvfb + Chrome/Chromium CDP `:9222`, noVNC Ingress proxy, PulseAudio `revera_sink` + `ffmpeg` audio stream, `pychromecast` discovery/casting, and `orpheon://pass` LAN QR receiver.
- Added clean `private_plugins` detection with AI-ready extension guide when running in public-only mode.
