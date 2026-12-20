# Home Assistant Test Instance Documentation

A standalone Home Assistant Core instance (beta-ready) for testing integrations, add-ons, and upcoming Home Assistant releases in isolation.

## ⚙️ Configuration

Configure the app via the **Configuration** tab in the Home Assistant App page.

Key features:

- **Read-only prod mount (`/config:ro`)**: Never mutates your production Home Assistant directory.
- **Database options (`database_type`)**:
  - `sqlite` (default): Local SQLite file inside `/data/homeassistant/home-assistant_v2.db`.
  - `mariadb_addon`: Native support for the official Home Assistant MariaDB add-on (`mysql:want`) using an isolated database (`mariadb_database`, default `homeassistant_dev`). Refuses prod database names (`home`, `homeassistant`).
  - `custom_db_url`: Explicit SQLAlchemy URL.
- **Prod → Dev Sync (`sync_mode`)**: `off`, `on_startup`, or `scheduled` (`sync_schedule`, default `0 3 * * *`).
- **Safety isolation**: Disables automations by default, rewrites `location_name` / `external_url` / `internal_url`, updates `.storage/http` trusted proxies & IP ban settings, disables prod-colliding integrations (`disable_integrations`), and preserves dev Long-Lived Access Tokens & `mcp_server` across restores (`preserve_dev_auth`).
- **Dev Control API (`enable_dev_control_api`)**: Optional Bearer-authenticated sidecar on port `8125` for on-demand sync (`POST /sync`), error logs (`GET /logs`), health (`GET /health`), and allowlisted integration deployment (`POST /deploy-integration`).

## 📂 Folder Usage

- `/config` (read-only): Production Home Assistant configuration used as the source for optional sync.
- `/data/homeassistant`: Isolated configuration and runtime storage for the dev instance.

## Support

For issues and feature requests, please use the GitHub repository issues.
