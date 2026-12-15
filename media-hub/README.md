# Revera Media Hub — Home Assistant Add-on (App)

Modular, SemVer-versioned (`major.minor.patch`) Home Assistant Add-on providing a server-side synchronous **QuickJS** extension runtime, Chromium CDP host (`:9222`), **noVNC** setup UI, **PulseAudio + ffmpeg** streaming pipeline, **Chromecast & AirPlay/Web Sender** hybrid casting, **Cross-Platform Group Sessions**, and a 1:1 **Revera Glass-UI PWA**.

## Credits & Open-Source Attribution

- **[Revera (`caruno-git/Revera`)](https://github.com/caruno-git/Revera)** — Inspiration for the Glass-UI design language, `orpheon://pass` LAN transfer protocol, extension API contract (`API.md`, `GUIDE.md`, `UI-LOOKS.md`), and repository store specification.
- **[Orpheon (`kota-zo/Orpheon`)](https://github.com/kota-zo/Orpheon)** — Upstream open-source extension specification, declarative `UI-LOOKS` blocks, and action-permission security model.

## Example Compatible Community Extensions

> **Note:** These community extensions are external third-party projects and are **not bundled** with this add-on. You can add their repository `index.json` URLs or `.zip` releases via the in-app **Store** or `config.yaml` (`plugin_repos`).

- **[`prakha194/Melzo-Extension`](https://github.com/prakha194/Melzo-Extension)** — Community audio-source & metadata extension.
- **[`TScadden/scadify-soundcloud`](https://github.com/TScadden/scadify-soundcloud)** — Recommended SoundCloud search, playback, and download-source extension.
- **[`solidsnakeater/solid-source-myspoti`](https://gitlab.com/solidsnakeater/solid-source-myspoti)** — Multi-source audio & download resolver.
- **[`solidsnakeater/lossless-flac-myspoti`](https://gitlab.com/solidsnakeater/lossless-flac-myspoti)** — Lossless FLAC `audio-source` & `download-source` resolver.
- **[`solidsnakeater/youtubemusic-myspoti`](https://gitlab.com/solidsnakeater/youtubemusic-myspoti)** — YouTube Music search & playback extension.
- **[`VanshBhardwaj24/orpheon-fresh-home`](https://github.com/VanshBhardwaj24/orpheon-fresh-home)** — Dynamic Home recommendations & Glass-UI shelf extension.

## Configuration Options (`config.yaml`)

| Option | Default | Description |
|---|---|---|
| `public_url` | `""` | Public HTTPS URL (e.g. via Cloudflared) used for `/session/<token>` Group Session links and HMAC-signed remote cast streams. |
| `plugin_repos` | `[]` | List of Revera/Orpheon `index.json` URLs to auto-register on startup. |
| `auto_install_plugins` | `[]` | Extension IDs to auto-install from `plugin_repos` on first boot. |
| `auto_update_plugins` | `false` | Auto-update installed extensions (pauses on permission escalations). |
| `database_url` | `""` | Optional MariaDB/MySQL DSN (auto-discovers HA `core_mariadb` via `mysql:want`; defaults to SQLite). |
| `cache_max_mb` | `512` | Maximum temporary server-side stream cache size (MB). Persistent offline downloads stay strictly on the client PWA (OPFS/IndexedDB). |
| `cache_ttl_days` | `30` | TTL in days for cached stream metadata. |
| `allowed_spotify_accounts` | `[]` | Optional allowlist of Spotify profile URLs/handles permitted to log into the PWA. |
| `allowed_youtube_accounts` | `[]` | Optional allowlist of YouTube Music handles/URLs permitted to log into the PWA. |
| `public_guest_mode_enabled` | `false` | Enable an isolated anonymous-plugin-only Guest login mode. |
| `session_inactivity_cleanup_days` | `7` | Days of inactivity before expired Group Sessions are cleaned up. |
| `default_deduplication_enabled` | `true` | Default ISRC/canonical track deduplication & vote-boost state for Group Sessions. |
