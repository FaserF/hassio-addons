# Changelog

## 0.1.0

- Unify legacy `media-hub` (Cevlon Hub Web PWA, Telegram Mini App, Ingress `:8198`) and Wayland HDMI TV OS (`cevlon-launcher.deb`, Companion `:8765`) into a single stable `cevlon` add-on based on `ghcr.io/faserf/cevlon-hub:0.9.0`.
- Add `enable_hub` and `enable_tv_os` toggles, full `media-hub` options/schema compatibility, and `USER root` supervisor entrypoint with clean `SIGTERM`/`SIGINT` handling.
- Fix documentation label URL typo in `Dockerfile` and graduate add-on out of `experimental`.
