# Home Assistant App: Vaultwarden Key Connector

Bitwarden-compatible Key Connector service for Vaultwarden (based on [`acul021/key-connector`](https://github.com/acul021/key-connector)), enabling master-passwordless SSO login once Vaultwarden supports Key Connector ([PR #7419](https://github.com/dani-garcia/vaultwarden/pull/7419)).

## Installation

1. Add the `FaserF/hassio-addons` repository to your Home Assistant Add-on Store.
2. Install **Vaultwarden Key Connector**.
3. Configure `identity_authority` (e.g. `https://vault.example.com/identity`) and `cors_allowed_origins` (e.g. `https://vault.example.com`).
4. Expose port `8081` behind an HTTPS reverse proxy (Bitwarden clients require HTTPS for Key Connector) or enable `ssl: true` with valid certificates in `/ssl/`.
5. Start the app.

## Configuration

| Option                    | Description                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| `log_level`               | Log verbosity (`trace`, `debug`, `info`, `notice`, `warning`, `error`, `fatal`).                    |
| `identity_authority`      | Vaultwarden identity URL for OIDC discovery (`https://<vault-domain>/identity`).                    |
| `cors_allowed_origins`    | Comma-separated allowed browser origins (`https://<vault-domain>`).                                 |
| `encryption_key`          | Optional Base64-encoded 32-byte AES-256-GCM key. Auto-generated at `/data/encryption.key` if empty. |
| `database_url`            | Optional PostgreSQL URL. Defaults to local SQLite (`/data/keyconnector.db`).                        |
| `identity_public_key_pem` | Optional static RSA public key PEM instead of OIDC discovery.                                       |
| `jwt_issuer`              | Optional static JWT issuer when using `identity_public_key_pem`.                                    |
| `ssl`                     | Enable direct HTTPS termination in Nginx (`false` recommended behind reverse proxy).                |
| `certfile` / `keyfile`    | SSL certificate and key filenames inside `/ssl/`.                                                   |

## Backup Warning

> [!CAUTION]
> `/data/encryption.key` and `/data/keyconnector.db` are both required to decrypt stored user keys. Back up your Home Assistant `/data` regularly; losing the encryption key permanently locks Key Connector users out of their vaults.

## Vaultwarden Configuration

In your Vaultwarden instance (with PR #7419 support):

```ini
KEY_CONNECTOR_ENABLED=true
KEY_CONNECTOR_URL=https://keyconnector.example.com
KEY_CONNECTOR_ORG_NAME=My Organization
```
