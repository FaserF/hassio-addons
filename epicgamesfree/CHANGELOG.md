# Changelog

## 1.1.1-dev-20261221-0534-454277a (2026-12-26)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-gamesfree](https://github.com/FaserF/ha-gamesfree)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`bbe91ee8e`](https://github.com/FaserF/hassio-addons/commit/bbe91ee8e))

### ✨ New Features

- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))

## 1.1.0 (2026-12-17)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-gamesfree](https://github.com/FaserF/ha-gamesfree)

### 📚 Documentation

- **docs:** Strip duplicate DEPRECATION_NOTICE and Unsupported blocks in standardize_readmes.py ([f9140eced](https://github.com/FaserF/hassio-addons/commit/f9140eced))

## 1.0.1 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-gamesfree](https://github.com/FaserF/ha-gamesfree)

- Manual release via Orchestrator

## 1.0.0 (2026-12-14)

> [!CAUTION]
> **DEPRECATED / END OF LIFE:** This add-on is no longer maintained and will receive no further updates.
> **AUTOMATIC MIGRATION:** Updating to this release will **AUTOMATICALLY** install the native replacement integration, migrate your existing configuration/data, register it in **Home Assistant Marketplace**, and stop this add-on.
> Replacement repository: [https://github.com/FaserF/ha-gamesfree](https://github.com/FaserF/ha-gamesfree)

### ✨ New Features

- **deprecation:** Support --replacement-url in toggle_support and rename HACS to Home Assistant Marketplace ([67406e2ab](https://github.com/FaserF/hassio-addons/commit/67406e2ab))
- **workflows:** Universal deprecated add-on auto-install, staging, and stop-on-start ([e718ddcb7](https://github.com/FaserF/hassio-addons/commit/e718ddcb7))
- **workflows:** Universal deprecation changelog/banner support and deprecate googlehome addon ([48a356481](https://github.com/FaserF/hassio-addons/commit/48a356481))

### 🐛 Bug Fixes

- **deprecation:** Detect [DEPRECATED] in name/description in addition to stage: deprecated ([44ea97c36](https://github.com/FaserF/hassio-addons/commit/44ea97c36))

## 0.2.0 (2026-12-14)

### ⚠️ Deprecation

- **DEPRECATED**: This add-on no longer receives updates and is replaced by the native Home Assistant integration [`FaserF/ha-gamesfree`](https://github.com/FaserF/ha-gamesfree) (supporting Epic Games, Amazon Prime Gaming, GOG, Steam, and Unreal Engine / Fab with an embedded HA 2026.12 panel and automatic add-on migration).
- Added prominent deprecation warning banner in the Web UI, startup logs, and documentation.

## 0.1.3 (2026-11-21)

### ✨ Features

- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- enforce patched nginx for CVE-2026-123007 across 10 addons ([`2aa47a45`](https://github.com/FaserF/hassio-addons/commit/2aa47a4566f54f2634f53dd87bfa1f46cf707e7c))
- ci linter fixes ([`ee7a0d7e`](https://github.com/FaserF/hassio-addons/commit/ee7a0d7efa86c13ad6ba1b350a38a7217b6be3ff))

### 📌 Release Note

- Security: enforce patched nginx (>=1.28.3-r8 / >=1.30.7-r0 / >=1.26.3-3+deb13u11) against CVE-2026-123007

## 0.1.2 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))
- bump versions for all addons with updated base image ([`9b1b24c1`](https://github.com/FaserF/hassio-addons/commit/9b1b24c1a8d83d7161d2264f52cf4e4118d821bd))

## 0.1.0

- Initial release
