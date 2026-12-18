# Vaultwarden (Dev / Custom)

<img src="https://raw.githubusercontent.com/FaserF/hassio-addons/edge/vaultwarden-dev/logo.png" width="100" alt="Logo" />

> Generic edge/dev Vaultwarden app for testing custom forks and upstream PRs in parallel with official Vaultwarden

📖 [Documentation](https://github.com/FaserF/hassio-addons/blob/edge/vaultwarden-dev/DOCS.md) | 📝 [Changelog](https://github.com/FaserF/hassio-addons/blob/edge/vaultwarden-dev/CHANGELOG.md)

---

## About

Based 1:1 on the official Home Assistant Vaultwarden app, with a configurable `VAULTWARDEN_IMAGE` build argument (currently `ghcr.io/acul021/vaultwarden:testing`), port `7278` for parallel testing, and generic `env_vars` + Key Connector options.
