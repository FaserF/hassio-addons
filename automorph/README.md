# AutoMorph Home Assistant Add-on

Automated Android APK patching and distribution powered by [Morphe Desktop](https://github.com/MorpheApp/morphe-desktop) and [holjab/AutoMorph](https://github.com/holjab/AutoMorph), packaged on the Home Assistant Alpine base image with a trimmed `jlink` Java 21 runtime.

## Features

- **HA Ingress Web UI** (Nginx proxy on port `8099` with SSE anti-buffering for live logs)
- **Direct HTTP API & Repository** on port `8080` (F-Droid `/repo/index-v2.json` & Obtainium `/api/obtainium/export`)
- **Resource-friendly Alpine base** with configurable `low_spec_mode` and `java_max_heap_mb`
- **Optional `ha-revera` auto-discovery** (`local`, `edge`, `stable` channels) exposing status sensors, `revera_automorph_apk_updated` events, and HA services (`revera.automorph_run`, `revera.automorph_run_app`, `revera.automorph_check_updates`)
- **No SMTP required** — email notifications are disabled by default in favor of Home Assistant Telegram automations
