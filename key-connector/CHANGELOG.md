# Changelog

## 0.1.0

### Initial Release

- Initial release of Vaultwarden Key Connector Home Assistant App (`acul021/key-connector`).
- Multi-architecture source build (`amd64` and `aarch64`) on `debian-base:9.5.2`.
- Automatic AES-256-GCM encryption key generation and persistence at `/data/encryption.key`.
- Support for OIDC discovery (`identity_authority`), static RSA public key, SQLite/PostgreSQL, CORS, and optional Nginx SSL termination.
