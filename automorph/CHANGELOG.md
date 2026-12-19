# Changelog

## 1.0.0

- Initial release packaging `holjab/AutoMorph` (pinned commit `14418fe`) on `ghcr.io/hassio-addons/base:21.1.1` (Alpine).
- Multi-stage trimmed `jlink` Java 21 runtime with `morphe-desktop-2.7.0-all.jar`.
- Home Assistant Ingress support via Nginx (`8099`) with SSE anti-buffering and path-rewriting shim.
- Supervisor `automorph` discovery payload for `ha-revera` integration.
- Flexible add-on configuration options for heap size, low-spec mode, schedule, retention, and endpoint URL.
