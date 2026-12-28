---
title: 'Paired Integrations & Add-ons'
description: 'Bidirectional matrix linking Home Assistant Apps (Add-ons) with their companion HACS integrations and CI tooling.'
---

# Paired Integrations & Add-ons

Generated from [`docs/companion_pairs.yml`](companion_pairs.yml) by `.scripts/sync_companion_pairs.py`. Each paired add-on's `DOCS.md`, `README.md`, and `docs/addons/<slug>.md` page carries a synchronized companion callout block.

## Active Pairs

| Home Assistant App (Add-on) | Paired Integration | Domain | Auto-Install | Add-on Links | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Antigravity Headless** (`antigravity-headless`) | [`FaserF/ha-agy-headless`](https://faserf.github.io/ha-agy-headless/) ([Issues](https://github.com/FaserF/ha-agy-headless/issues)) | `agy_headless` | Yes | [Docs](addons/antigravity-headless.md) · [Store](https://faserf.github.io/hassio-addons/store/antigravity-headless/) · [Configure](/hassio-addons/demo/?addon=antigravity-headless) | Control plane, multi-account cluster UI, smart priority switching, ToS recovery, and HA services. |
| **Trade Republic Session Keeper** (`traderepublic`) | [`FaserF/ha-finance-hub`](https://faserf.github.io/ha-finance-hub/) ([Issues](https://github.com/FaserF/ha-finance-hub/issues)) | `finance_hub` | No | [Docs](addons/traderepublic.md) · [Store](https://faserf.github.io/hassio-addons/store/traderepublic/) · [Configure](/hassio-addons/demo/?addon=traderepublic) | Active 24/7 WebSocket & token keeper companion (replaces obsolete standalone ha-traderepublic). |
| **WhatsApp Gateway** (`whatsapp`) | [`FaserF/ha-whatsapp`](https://faserf.github.io/ha-whatsapp/) ([Issues](https://github.com/FaserF/ha-whatsapp/issues)) | `whatsapp` | Yes | [Docs](addons/whatsapp.md) · [Store](https://faserf.github.io/hassio-addons/store/whatsapp/) · [Configure](/hassio-addons/demo/?addon=whatsapp) | Companion gateway auto-installed by 10-integration.sh for notifications, messaging, and webhooks. |
| **ShieldDNS** (`shielddns`) | [`FaserF/ha-shielddns`](https://faserf.github.io/ha-shielddns/) ([Issues](https://github.com/FaserF/ha-shielddns/issues)) | `shielddns` | Yes | [Docs](addons/shielddns.md) · [Store](https://faserf.github.io/hassio-addons/store/shielddns/) · [Configure](/hassio-addons/demo/?addon=shielddns) | Companion DNS manager auto-installed by shielddns_integration.sh for DoT/DoH monitoring and controls. |
| **AegisBot** (`aegisbot`) | [`FaserF/ha-aegisbot`](https://faserf.github.io/ha-aegisbot/) ([Issues](https://github.com/FaserF/ha-aegisbot/issues)) | `aegisbot` | Yes | [Docs](addons/aegisbot.md) · [Store](https://faserf.github.io/hassio-addons/store/aegisbot/) · [Configure](/hassio-addons/demo/?addon=aegisbot) | Companion Telegram group defender auto-installed by aegisbot_integration.sh. |
| **DBF (DB-Infoscreen)** (`dbf`) | [`FaserF/ha-db_infoscreen`](https://faserf.github.io/ha-db_infoscreen/) ([Issues](https://github.com/FaserF/ha-db_infoscreen/issues)) | `db_infoscreen` | Yes | [Docs](addons/dbf.md) · [Store](https://faserf.github.io/hassio-addons/store/dbf/) · [Configure](/hassio-addons/demo/?addon=dbf) | Companion departure board backend auto-managed by dbf-integration-manager. |
| **Apache2** (`apache2`) | [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) ([Issues](https://github.com/FaserF/ha-webserver/issues)) | `webserver_app` | Yes | [Docs](addons/apache2.md) · [Store](https://faserf.github.io/hassio-addons/store/apache2/) · [Configure](/hassio-addons/demo/?addon=apache2) | Webserver App companion managed via shared webserver_app_integration.sh. |
| **Apache2 Minimal** (`apache2-minimal`) | [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) ([Issues](https://github.com/FaserF/ha-webserver/issues)) | `webserver_app` | Yes | [Docs](addons/apache2-minimal.md) · [Store](https://faserf.github.io/hassio-addons/store/apache2-minimal/) · [Configure](/hassio-addons/demo/?addon=apache2-minimal) | Webserver App companion managed via shared webserver_app_integration.sh. |
| **Apache2 Minimal with MariaDB Client** (`apache2-minimal-mariadb`) | [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) ([Issues](https://github.com/FaserF/ha-webserver/issues)) | `webserver_app` | Yes | [Docs](addons/apache2-minimal-mariadb.md) · [Store](https://faserf.github.io/hassio-addons/store/apache2-minimal-mariadb/) · [Configure](/hassio-addons/demo/?addon=apache2-minimal-mariadb) | Webserver App companion managed via shared webserver_app_integration.sh. |
| **NGINX** (`nginx`) | [`FaserF/ha-webserver`](https://faserf.github.io/ha-webserver/) ([Issues](https://github.com/FaserF/ha-webserver/issues)) | `webserver_app` | Yes | [Docs](addons/nginx.md) · [Store](https://faserf.github.io/hassio-addons/store/nginx/) · [Configure](/hassio-addons/demo/?addon=nginx) | Webserver App companion managed via shared webserver_app_integration.sh. |

## Migration / Deprecated Pairs

| Home Assistant App (Add-on) | Paired Integration | Domain | Auto-Install | Add-on Links | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tado Auto Assist (Deprecated)** (`tado_aa`) | [`FaserF/ha-tado-aa`](https://faserf.github.io/ha-tado-aa/) ([Issues](https://github.com/FaserF/ha-tado-aa/issues)) | `tado_aa` | No | [Docs](addons/tado_aa.md) · [Store](https://faserf.github.io/hassio-addons/store/tado_aa/) · [Configure](/hassio-addons/demo/?addon=tado_aa) | Migration target replacing the deprecated tado_aa add-on with a native HA integration. |

## Dev Tooling

| Home Assistant App (Add-on) | Paired Integration | Domain | Auto-Install | Add-on Links | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Home Assistant Test Instance** (`ha_test_instance`) | [`FaserF/repo-template`](https://faserf.github.io/repo-template/) ([Issues](https://github.com/FaserF/repo-template/issues)) | — | No | [Docs](addons/ha_test_instance.md) · [Store](https://faserf.github.io/hassio-addons/store/ha_test_instance/) · [Configure](/hassio-addons/demo/?addon=ha_test_instance) | Isolated HA Core test target for reusable-ha-dev-live-test.yml CI verification. |

## Maintenance

```bash
python3 .scripts/sync_companion_pairs.py --apply   # Update matrix, index & callout blocks
python3 .scripts/sync_companion_pairs.py --check   # Verify zero drift in CI
```
