# Wiki.js v3 Documentation

Wiki.js v3 for Home Assistant OS (`ghcr.io/requarks/wiki:3.11.0`).

> **Breaking Change in 4.0.0 (Wiki.js 2.x → 3.x):**
> Wiki.js 3.x drops MariaDB/MySQL support and exclusively uses **PostgreSQL 17/18/19** with extensions `ltree` and `pg_trgm`.
> There is no web setup wizard — set `admin_email` for the initial boot (Wiki.js 3.11.0 creates the account with default password `12345678`, which must be changed on first login).

## ⚙️ Configuration

Configure the app via the **Configuration** tab in Home Assistant.

### Internal PostgreSQL Mode (default)

```yaml
db_mode: internal
db_name: wiki
db_user: wikijs
db_schema: wiki
admin_email: admin@example.com
admin_password: 'change-me'
log_level: info
ssl: false
```

If `db_password` is left empty in `internal` mode, a random password is generated once and persisted at `/data/.internal_pg_password`.

### External PostgreSQL Mode

```yaml
db_mode: external
db_host: 'postgres.example.local'
db_port: 5432
db_name: wiki
db_user: wikijs
db_password: 'REDACTED_SECRET_6ee4c873'
db_schema: wiki
db_ssl: false
admin_email: admin@example.com
admin_password: 'change-me'
log_level: info
ssl: false
```

Required PostgreSQL extensions on external servers:

```sql
CREATE EXTENSION IF NOT EXISTS ltree SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA pg_catalog;
```

## 🔄 Automatic Migration from Wiki.js v2 (MariaDB)

When upgrading from v2.x with the `core_mariadb` app running:

1. A full SQL backup of the legacy MariaDB `wiki` database is saved to `/config/backups/wiki_v2_mariadb_<timestamp>.sql`.
2. After Wiki.js v3 initializes the PostgreSQL schema, `migrate_v2.mjs` imports `groups`, `users`, `userGroups`, `tags`, and `pages` idempotently.
3. A JSON report is written to `/config/backups/wiki_v2_migration_report_<timestamp>.json`.
4. The legacy MariaDB database is **never modified or deleted**.
5. Once completed, `/data/.migrated_from_v2` prevents re-running the migration on future restarts.

## 📂 Folder Usage

- `/data/postgresql`: Embedded PostgreSQL 18 cluster (used only when `db_mode: internal`).
- `/data/wiki`: Wiki.js content cache and temporary uploads.
- `/config/backups`: Automatic MariaDB v2 dumps, migration reports, and pre-reset PostgreSQL backups.
- `/config/git`: Git SSH keys and local repository storage.
- `/ssl`: SSL certificates when `ssl: true`.
