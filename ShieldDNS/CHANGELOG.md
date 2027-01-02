# Changelog

## 2.6.4-dev-20270101-0024-b32bbc4 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-fix (shfmt,ruff,prettier,markdownlint) + update project manifests** ([`8a28be77b`](https://github.com/FaserF/hassio-addons/commit/8a28be77b))

- Edge development build tracking `master` toward `2.6.4` ([`8a28be77b`](https://github.com/FaserF/hassio-addons/commit/8a28be77b))

## 2.6.3 (2027-01-01)

### 🐛 Bug Fixes

- **security:** Add request timeouts, drop shell=True, fix dead doc links ([#1667](https://github.com/FaserF/hassio-addons/issues/1667)) ([a3c0ee0fb](https://github.com/FaserF/hassio-addons/commit/a3c0ee0fb))
- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))
- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### 🔧 Maintenance

- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **version:** Downgrade manual bump before automated release ([a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))

## 2.6.2 (2026-12-26)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))
- **shielddns:** Enable Force SSO and add OIDC user mapping/allowlist options ([906a4d2ee](https://github.com/FaserF/hassio-addons/commit/906a4d2ee))
- **shielddns:** Expose ui_auth_mode and native OIDC SSO options in standalone addon ([e096f0d96](https://github.com/FaserF/hassio-addons/commit/e096f0d96))

### 🐛 Bug Fixes

- **shielddns:** Bump ShieldDNS to v1.13.20 with ldflags version injection ([661889455](https://github.com/FaserF/hassio-addons/commit/661889455))
- **shielddns:** Bump ShieldDNS to 1.13.19 (addon 2.6.1) ([ba99dd473](https://github.com/FaserF/hassio-addons/commit/ba99dd473))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Migrate addons to @faserf v10.0.0 tokens, remove legacy UI & duplicates ([8cf03097b](https://github.com/FaserF/hassio-addons/commit/8cf03097b))
- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([40cf9440d](https://github.com/FaserF/hassio-addons/commit/40cf9440d))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Update dependency faserf/shielddns to v1.13.17 ([#1586](https://github.com/FaserF/hassio-addons/issues/1586)) ([3e07df8ab](https://github.com/FaserF/hassio-addons/commit/3e07df8ab))

## 2.6.1 (2026-12-24)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))
- **shielddns:** Enable Force SSO and add OIDC user mapping/allowlist options ([906a4d2ee](https://github.com/FaserF/hassio-addons/commit/906a4d2ee))
- **shielddns:** Expose ui_auth_mode and native OIDC SSO options in standalone addon ([e096f0d96](https://github.com/FaserF/hassio-addons/commit/e096f0d96))

### 🐛 Bug Fixes

- **shielddns:** Bump ShieldDNS to 1.13.19 (addon 2.6.1) ([ba99dd473](https://github.com/FaserF/hassio-addons/commit/ba99dd473))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Modernize ShieldDNS endpoint & Trade Republic sunset card to FaserF v8 tokens ([df8bdc9f5](https://github.com/FaserF/hassio-addons/commit/df8bdc9f5))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))
- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **version:** Downgrade manual bump before automated release ([40cf9440d](https://github.com/FaserF/hassio-addons/commit/40cf9440d))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Update dependency faserf/shielddns to v1.13.17 ([#1586](https://github.com/FaserF/hassio-addons/issues/1586)) ([3e07df8ab](https://github.com/FaserF/hassio-addons/commit/3e07df8ab))

## 2.6.0 (2026-12-17)

### ✨ New Features

- **shielddns:** Add persistent credential vault key option and data dir env ([5dfa90fca](https://github.com/FaserF/hassio-addons/commit/5dfa90fca))

### 🎨 UI / Translations

- **ui:** Align googlehome, ShieldDNS, and traderepublic add-on UIs with faserf-tokens glassmorphism ([d3db74b42](https://github.com/FaserF/hassio-addons/commit/d3db74b42))

## 2.5.25 (2026-12-09)

### 🔧 Maintenance

- ⬆️ Update Add-on base images ([#1427](https://github.com/FaserF/hassio-addons/issues/1427)) ([9b446675](https://github.com/FaserF/hassio-addons/commit/9b446675))

## 2.5.24 (2026-12-09)

### 🐛 Bug Fixes

- **ci,docs:** Resolve ShellCheck SC2336, markdownlint, broken links, hermes-bot permissions, and Python 3.15/3.14 fallback ([86effcfd](https://github.com/FaserF/hassio-addons/commit/86effcfd))

### 🔧 Maintenance

- ⬆️ Update alpine Docker tag to v3.25 ([#1448](https://github.com/FaserF/hassio-addons/issues/1448)) ([0730a773](https://github.com/FaserF/hassio-addons/commit/0730a773))

## 2.5.23 (2026-12-07)

### ✨ New Features

- **shielddns:** Keep port 53 alive with bootstrap CoreDNS during developer_mode compile ([06cd01b3](https://github.com/FaserF/hassio-addons/commit/06cd01b3))

### 🐛 Bug Fixes

- **shielddns:** Fix hadolint DL3006 placement and bootstrap CoreDNS upstreams ([4603d080](https://github.com/FaserF/hassio-addons/commit/4603d080))
- **shielddns:** Migrate s6-overlay v3, remove build.yaml, fix HA integration path & dev_mode cache ([71732f2e](https://github.com/FaserF/hassio-addons/commit/71732f2e))
- **shielddns:** Prevent HTTP 000000 log noise and support github_token in integration check ([cff82d61](https://github.com/FaserF/hassio-addons/commit/cff82d61))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

### 📦 Other Changes

- Release 2.5.23 (FaserF/ShieldDNS v1.13.16) ([b7c06491](https://github.com/FaserF/hassio-addons/commit/b7c06491))
- Release 2.5.22 (FaserF/ShieldDNS v1.13.15) ([dddc0bbb](https://github.com/FaserF/hassio-addons/commit/dddc0bbb))
- Release 2.5.21 (FaserF/ShieldDNS v1.13.14) ([a0f04817](https://github.com/FaserF/hassio-addons/commit/a0f04817))

## 2.5.22 (2026-12-07)

### ✨ New Features

- **shielddns:** Keep port 53 alive with bootstrap CoreDNS during developer_mode compile ([06cd01b3](https://github.com/FaserF/hassio-addons/commit/06cd01b3))

### 🐛 Bug Fixes

- **shielddns:** Fix hadolint DL3006 placement and bootstrap CoreDNS upstreams ([4603d080](https://github.com/FaserF/hassio-addons/commit/4603d080))
- **shielddns:** Migrate s6-overlay v3, remove build.yaml, fix HA integration path & dev_mode cache ([71732f2e](https://github.com/FaserF/hassio-addons/commit/71732f2e))
- **shielddns:** Prevent HTTP 000000 log noise and support github_token in integration check ([cff82d61](https://github.com/FaserF/hassio-addons/commit/cff82d61))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))

### 📦 Other Changes

- Release 2.5.22 (FaserF/ShieldDNS v1.13.15) ([dddc0bbb](https://github.com/FaserF/hassio-addons/commit/dddc0bbb))
- Release 2.5.21 (FaserF/ShieldDNS v1.13.14) ([a0f04817](https://github.com/FaserF/hassio-addons/commit/a0f04817))

## 2.5.21 (2026-12-07)

### ✨ New Features

- **shielddns:** Keep port 53 alive with bootstrap CoreDNS during developer_mode compile ([06cd01b3](https://github.com/FaserF/hassio-addons/commit/06cd01b3))

### 🐛 Bug Fixes

- **shielddns:** Fix hadolint DL3006 placement and bootstrap CoreDNS upstreams ([4603d080](https://github.com/FaserF/hassio-addons/commit/4603d080))
- **shielddns:** Migrate s6-overlay v3, remove build.yaml, fix HA integration path & dev_mode cache ([71732f2e](https://github.com/FaserF/hassio-addons/commit/71732f2e))
- **shielddns:** Prevent HTTP 000000 log noise and support github_token in integration check ([cff82d61](https://github.com/FaserF/hassio-addons/commit/cff82d61))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) ([#1405](https://github.com/FaserF/hassio-addons/pull/1405)) ([2756ef60](https://github.com/FaserF/hassio-addons/commit/2756ef60))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.13 ([#1373](https://github.com/FaserF/hassio-addons/issues/1373)) ([a8b6db40](https://github.com/FaserF/hassio-addons/commit/a8b6db40))

### 📦 Other Changes

- Release 2.5.21 (FaserF/ShieldDNS v1.13.14) ([a0f04817](https://github.com/FaserF/hassio-addons/commit/a0f04817))

## 2.5.20 (2026-11-19)

### ✨ Features

- default DoT to 853 and DoH to 443 ([`b30592f2`](https://github.com/FaserF/hassio-addons/commit/b30592f268cdf18c85a05d4ff7af13c5c6e5fed7))
- add fallback for mariadb host resolution in host network mode ([`cdf085e8`](https://github.com/FaserF/hassio-addons/commit/cdf085e8bfdc078b3f95ff9eaaf4a8983593f6df))
- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- pre-resolve DB_HOST to IP to prevent MariaDB disconnects ([`8fe22e62`](https://github.com/FaserF/hassio-addons/commit/8fe22e626dc67e5c8e602772d60dee80e3f7f435))

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.13 (#1373) ([`a8b6db40`](https://github.com/FaserF/hassio-addons/commit/a8b6db40e3893b8f9ae50a15f47b43e894192221))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.11 (#1371) ([`52180961`](https://github.com/FaserF/hassio-addons/commit/52180961ecae014f4f5eb43e6828e3baf6953912))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.7 ([`3788cc3e`](https://github.com/FaserF/hassio-addons/commit/3788cc3edaaa83d3e0eb3fdbeb32e7f810e7c734))
- ⬆️ Update Add-on Softwares (#1367) ([`1e9f9748`](https://github.com/FaserF/hassio-addons/commit/1e9f9748bd5d879514426ef2caf66ef7a60da31a))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.5 (#1361) ([`88c2a327`](https://github.com/FaserF/hassio-addons/commit/88c2a327efb75643a3011f3a05684c05a4c42fab))

## 2.5.19 (2026-11-19)

### ✨ Features

- default DoT to 853 and DoH to 443 ([`b30592f2`](https://github.com/FaserF/hassio-addons/commit/b30592f268cdf18c85a05d4ff7af13c5c6e5fed7))
- add fallback for mariadb host resolution in host network mode ([`cdf085e8`](https://github.com/FaserF/hassio-addons/commit/cdf085e8bfdc078b3f95ff9eaaf4a8983593f6df))
- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- pre-resolve DB_HOST to IP to prevent MariaDB disconnects ([`8fe22e62`](https://github.com/FaserF/hassio-addons/commit/8fe22e626dc67e5c8e602772d60dee80e3f7f435))

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.11 (#1371) ([`52180961`](https://github.com/FaserF/hassio-addons/commit/52180961ecae014f4f5eb43e6828e3baf6953912))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.7 ([`3788cc3e`](https://github.com/FaserF/hassio-addons/commit/3788cc3edaaa83d3e0eb3fdbeb32e7f810e7c734))
- ⬆️ Update Add-on Softwares (#1367) ([`1e9f9748`](https://github.com/FaserF/hassio-addons/commit/1e9f9748bd5d879514426ef2caf66ef7a60da31a))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.5 (#1361) ([`88c2a327`](https://github.com/FaserF/hassio-addons/commit/88c2a327efb75643a3011f3a05684c05a4c42fab))

## 2.5.18 (2026-11-19)

### ✨ Features

- add fallback for mariadb host resolution in host network mode ([`cdf085e8`](https://github.com/FaserF/hassio-addons/commit/cdf085e8bfdc078b3f95ff9eaaf4a8983593f6df))
- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- pre-resolve DB_HOST to IP to prevent MariaDB disconnects ([`8fe22e62`](https://github.com/FaserF/hassio-addons/commit/8fe22e626dc67e5c8e602772d60dee80e3f7f435))

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.7 ([`3788cc3e`](https://github.com/FaserF/hassio-addons/commit/3788cc3edaaa83d3e0eb3fdbeb32e7f810e7c734))
- ⬆️ Update Add-on Softwares (#1367) ([`1e9f9748`](https://github.com/FaserF/hassio-addons/commit/1e9f9748bd5d879514426ef2caf66ef7a60da31a))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.5 (#1361) ([`88c2a327`](https://github.com/FaserF/hassio-addons/commit/88c2a327efb75643a3011f3a05684c05a4c42fab))

## 2.5.17 (2026-11-19)

### ✨ Features

- add fallback for mariadb host resolution in host network mode ([`cdf085e8`](https://github.com/FaserF/hassio-addons/commit/cdf085e8bfdc078b3f95ff9eaaf4a8983593f6df))
- move to stable root, bump to 0.1.9, fix ingress route ([`011d85f1`](https://github.com/FaserF/hassio-addons/commit/011d85f1c36cbf299d180bc3e120ba368abb8e38))

### 🐛 Bug Fixes

- pre-resolve DB_HOST to IP to prevent MariaDB disconnects ([`8fe22e62`](https://github.com/FaserF/hassio-addons/commit/8fe22e626dc67e5c8e602772d60dee80e3f7f435))

### 📦 Dependencies

- ⬆️ Update Add-on Softwares (#1367) ([`1e9f9748`](https://github.com/FaserF/hassio-addons/commit/1e9f9748bd5d879514426ef2caf66ef7a60da31a))

## 2.5.16 (2026-11-18)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.5 (#1361) ([`88c2a327`](https://github.com/FaserF/hassio-addons/commit/88c2a327efb75643a3011f3a05684c05a4c42fab))

## 2.5.15 (2026-11-17)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.2 (#1352) ([`29408c05`](https://github.com/FaserF/hassio-addons/commit/29408c05dead927e94591b6f66271d31497af91d))

## 2.5.14 (2026-11-17)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.1 ([`b9ee147e`](https://github.com/FaserF/hassio-addons/commit/b9ee147eb812aae38ed0bb311b1e5c56945a2848))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.13.0 (#1347) ([`5dc58a38`](https://github.com/FaserF/hassio-addons/commit/5dc58a3867277a39945d47c69f93f1f47a201fe0))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.12.11 ([`6dd4485c`](https://github.com/FaserF/hassio-addons/commit/6dd4485c54fe73b63a6e74f720d0cd44f297926b))

## 2.5.13 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))

## 2.5.12 (2026-11-12)

### 📦 Dependencies

- ⬆️ Update Add-on Softwares ([`3374e444`](https://github.com/FaserF/hassio-addons/commit/3374e444d2a6195d949d48455ae98f1e8d2646ba))
- bump version to 2.5.11 (ShieldDNS v1.12.4) ([`d6d2c51c`](https://github.com/FaserF/hassio-addons/commit/d6d2c51c11effc4b5c8c96244d6027451d3dc893))

## 2.5.11 (2026-11-04)

### 📦 Dependencies & Improvements

- ⬆️ Update dependency FaserF/ShieldDNS to v1.12.4
- 🗄️ Dual backend support: SQLite (default) and PostgreSQL
- 🌐 Fixed deal & affiliate redirect blocking (communicationads, digidip, awin1, etc.)
- ✏️ Fixed UI allow/block domain normalization and CSRF handling

## 2.5.10 (2026-11-04)

### 📦 Dependencies & Improvements

- ⬆️ Update dependency FaserF/ShieldDNS to v1.12.2
- 🛡️ Dual-stack (A + AAAA) blocklist synthesis to prevent dual-stack ad leakage
- 🛡️ Skip cosmetic adblock rules (`#@#`, `##`, etc.) and prevent false-positive domain blocks
- 🔄 Cluster auto-sync intervals and LAN/Tailscale ingress fixes

## 2.5.9 (2026-11-02)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))

## 2.5.8 (2026-10-24)

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))
- ⬆️ Update dependency coredns/coredns to v1.15.0 (#1207) ([`bf1965c9`](https://github.com/FaserF/hassio-addons/commit/bf1965c95658c0eb119c5037ad8ab3082c3c9ba0))

## 2.5.7 (2026-10-18)

- Manual release via Orchestrator

## 2.5.6 (2026-10-17)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.12.0 (#1189) ([`94402e99`](https://github.com/FaserF/hassio-addons/commit/94402e995b9e2bb8ac8f260b7533bae62c33b677))

## 2.5.5 (2026-10-15)

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))

## 2.5.4 (2026-10-05)

### ✨ Features

- add developer mode support ([`579e0d97`](https://github.com/FaserF/hassio-addons/commit/579e0d976ccf36b6abeb83649185c81553f2a2c8))

### 🐛 Bug Fixes

- fix shellcheck CI ([`936ba090`](https://github.com/FaserF/hassio-addons/commit/936ba09058c81a31269f37c4ab93eb5693235410))
- CI report fixes ([`0f30fc7c`](https://github.com/FaserF/hassio-addons/commit/0f30fc7ca78516fbc4d773140b8dc9c7e27706ab))
- extend healthcheck start period and reset boot loop protection on startup ([`25a9126d`](https://github.com/FaserF/hassio-addons/commit/25a9126d5ff6e5151edca8880940e96df3f1b315))
- fix dev docker build on low hardware ([`88ec5c71`](https://github.com/FaserF/hassio-addons/commit/88ec5c71a02d1c619addba6f502a7891643d708b))
- fix addon building ([`83398a02`](https://github.com/FaserF/hassio-addons/commit/83398a02f82c47ecd0823d177a14f650a823c6e0))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- updated addon description ([`61c7db3c`](https://github.com/FaserF/hassio-addons/commit/61c7db3c2353dd002ec49a90970517c9632fa8fe))

### 🎨 Style

- remove config options available in ui ([`a7fb1af4`](https://github.com/FaserF/hassio-addons/commit/a7fb1af40e82ed765fa7c01b271c5c33b7bdd0b2))

## 2.5.3 (2026-08-28)

### 🐛 Bug Fixes

- regenerate accurate changelogs for all addons and fix release commit matching in bump_version.py ([`b667eef9`](https://github.com/FaserF/hassio-addons/commit/b667eef9f23c882efd02c11535c2ea4c9bbad5f5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))

### 🚀 Other

- Standardize log_level configuration and handling across all add-ons ([`7ddda206`](https://github.com/FaserF/hassio-addons/commit/7ddda206529ef9453a58d36af03969ed975a8e66))

## 2.5.2 (2026-08-19)

### ✨ Features

- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- Github availablity check ([`8a5c7967f`](https://github.com/FaserF/hassio-addons/commit/8a5c7967fe45a835d4763dcde8afa26c8048c502))
- configure specific startup phases and integration discovery for relevant addons ([`2f939fbd8`](https://github.com/FaserF/hassio-addons/commit/2f939fbd8771f1d02798081dff4759e5c67fcc88))

### 🐛 Bug Fixes

- replace deprecated bashio::addon.stop with bashio::app.stop and harmonize APP_VERSION variables ([`e74d22d66`](https://github.com/FaserF/hassio-addons/commit/e74d22d66be715d3ea2efad6e4919b70bf4a81ce))
- harden parameter expansion in startup banner for set -u strict mode ([`cb8ad15bd`](https://github.com/FaserF/hassio-addons/commit/cb8ad15bd5df93dd1da6081ac20ab2332f4d3b29))
- use safe expansion \ for set -u compatibility ([`560bc0fce`](https://github.com/FaserF/hassio-addons/commit/560bc0fce19cd258f025a328ffd5f6addd78f688))
- add restart loop protection to startup banners and fix gt import error ([`da3008348`](https://github.com/FaserF/hassio-addons/commit/da3008348fc12ea389004b10665cbae4d7a8e112))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))
- ⬆️ Update dependency coredns/coredns to v1.14.7 (#997) ([`19004a6fa`](https://github.com/FaserF/hassio-addons/commit/19004a6faf6e1a77c60f1055181269fd3b39b809))

## 2.5.1 (2026-07-31)

### ✨ Features

- add supervisor discovery and auto-install/update ([`da8d4b48`](https://github.com/FaserF/hassio-addons/commit/da8d4b4828cbc22bd6a1bc65fd87e47bb0368a22))

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))
- ⬆️ Update dependency coredns/coredns to v1.14.6 [skip-tests] (#889) [skip-tests] ([`0e090884`](https://github.com/FaserF/hassio-addons/commit/0e09088447b17a59f3ed1ee48510f4e65e4d1277))

## 2.5.0 (2026-06-16)

### 📦 Dependencies

- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))
- ⬆️ Update alpine Docker tag to v3.24 [skip-tests] (#838) [skip-tests] ([`ad976832`](https://github.com/FaserF/hassio-addons/commit/ad976832201babefa6016e8444ad6adbbcab8c8a))
- ⬆️ Update Add-on Softwares [skip-tests] ([`eae5adb3`](https://github.com/FaserF/hassio-addons/commit/eae5adb36fc127508d6ebc681cb87e3106b8343e))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))

## 2.4.6 (2026-05-07)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.8.0 [skip-tests] ([`e181eb1b`](https://github.com/FaserF/hassio-addons/commit/e181eb1b9d72d074bc3d8b69e2e2e4d7cace881c))

### 🚀 Other

- fixed changelog base image links ([`297c9266`](https://github.com/FaserF/hassio-addons/commit/297c9266aff47d48ab8b78c12469436a86f2eefd))
- fixed changelog base image links ([`c464f4b3`](https://github.com/FaserF/hassio-addons/commit/c464f4b309a0e569cce87a2b2086bf181596eef5))

## 2.4.5 (2026-04-24)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.7.0 [skip-tests] (#771) [skip-tests] ([`e124a4d6`](https://github.com/FaserF/hassio-addons/commit/e124a4d6ef139eb59216dabe4b730578ace82b87))
- ⬆️ Update dependency coredns/coredns to v1.14.3 [skip-tests] (#768) [skip-tests] ([`c5194348`](https://github.com/FaserF/hassio-addons/commit/c519434854888ac489e0101e24f55dd785925047))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/app-base/releases/tag/v20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.6.4 [skip-tests] (#765) [skip-tests] ([`001c7080`](https://github.com/FaserF/hassio-addons/commit/001c70805361d5b9f6d8fd139089b718a8e7cabd))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.6.3 [skip-tests] (#759) [skip-tests] ([`cdbadab6`](https://github.com/FaserF/hassio-addons/commit/cdbadab6e9862cdb589d23933c23d2daa3c36989))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.6.1 [skip-tests] (#758) [skip-tests] ([`91b5d366`](https://github.com/FaserF/hassio-addons/commit/91b5d3668c6b06ee8dc76882788e320a28248b1a))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/app-base/releases/tag/v20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- small improvement ([`6d9a62b0`](https://github.com/FaserF/hassio-addons/commit/6d9a62b0579c0d15dc0eab3e3eade0671ea0742d))
- small improvement ([`9ac5fc69`](https://github.com/FaserF/hassio-addons/commit/9ac5fc69462c4811e416c8e5c518c79e172c1477))
- small code improvements ([`485e807a`](https://github.com/FaserF/hassio-addons/commit/485e807a6b8e989216de479c89700d2889b1c030))
- fixed homeassistant app base image links ([`99f50367`](https://github.com/FaserF/hassio-addons/commit/99f503679e9b461f86de82e91555442c700f843d))
- Ingress & Security improvements ([`53e608f4`](https://github.com/FaserF/hassio-addons/commit/53e608f41c969f8b08a47e129757a82fba95a414))
- CI supervisor test fixes ([`c5acd8a5`](https://github.com/FaserF/hassio-addons/commit/c5acd8a53079cd4b2d746699c397cc3499e47613))
- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`7a040ec8`](https://github.com/FaserF/hassio-addons/commit/7a040ec8304f4f6ffc2a5dbbcc237ef19e9aca10))
- fix docker build in newer alpine version ([`2fcb0e33`](https://github.com/FaserF/hassio-addons/commit/2fcb0e33989a51b0ce36a32544b0281b8d82279f))

## 2.4.3 (2026-04-11)

### 📦 Dependencies

- ⬆️ Update dependency FaserF/ShieldDNS to v1.6.0 [skip-tests] ([`c08525e6`](https://github.com/FaserF/hassio-addons/commit/c08525e63d92a4ef7364d952bc4de249c6a08626))
- ⬆️ Update dependency FaserF/ShieldDNS to v1.5.0 [skip-tests] (#748) [skip-tests] ([`98a5b5b0`](https://github.com/FaserF/hassio-addons/commit/98a5b5b01665cac226be2d28ab1ea82bf86c4267))

## 2.4.2 (2026-04-10)

### 📦 Dependencies

- ⬆️ Update Add-on Softwares [skip-tests] (#734) [skip-tests] ([`a66190c5`](https://github.com/FaserF/hassio-addons/commit/a66190c5cb3a4d4178f11e8e1285fec4c6641210))

## 2.4.1 (2026-04-09)

### 📦 Dependencies

- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- ⬆️ Update alpine Docker tag to v3.23 [skip-tests] ([`62d6686b`](https://github.com/FaserF/hassio-addons/commit/62d6686bd7e00833f032ed317b25a078fc0f49ab))

### 🚀 Other

- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- use docker WORKDIR ([`928d223a`](https://github.com/FaserF/hassio-addons/commit/928d223a27fbdae3e6e0db8a5d37ef13416e6d6b))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- CI & building fixes ([`9073d6ca`](https://github.com/FaserF/hassio-addons/commit/9073d6cad25ac37bbb8c1373b3fc016ed26b3fd7))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))

## 2.4.0 (2026-03-25)

### ✨ Features

- 🚀 **Premium Admin Dashboard**: Completely redesigned dark-themed UI with glassmorphism.
- 🛡️ **Setup Wizard**: New multi-step first-run experience for easy configuration.
- 📊 **Traffic Analytics**: Real-time Chart.js integration and hourly query history.
- 📝 **Live Query Log**: Real-time table of all DNS requests and blocking status.
- 🔍 **Blocklist Search**: Verify if domains are blocked directly from the UI.
- 📦 **Suggested Presets**: One-click activation for popular blocklists (OISD, Hagezi, etc.).
- 🔐 **Security**: Mandatory 12-character bcrypt password protection and session management.
- 📋 **Quick-Copy**: Easy configuration for DoT (Android) and DoH (Windows/iOS).

### 🚀 Other

- 📝 **Docs**: Clarified native dual support for DoT and DoH in README.
- 🔧 **Backend**: Implemented Go sidecar for CoreDNS management and API.

## 2.3.1 (2026-03-13)

### 📦 Dependencies

- ⬆️ Update cloudflare/cloudflared Docker tag to v2026.3.0 [skip-tests] ([`b135ae83`](https://github.com/FaserF/hassio-addons/commit/b135ae83edfc7a46be583df3ab9b951f6b28846a))
- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- ⬆️ Update cloudflare/cloudflared Docker tag to v2026.2.0 [skip-tests] (#641) [skip-tests] ([`6086e70d`](https://github.com/FaserF/hassio-addons/commit/6086e70db870f39acd05560c5e949e0c90fce9fa))

### 🚀 Other

- security & docs improvements codeql ([`a4a06f09`](https://github.com/FaserF/hassio-addons/commit/a4a06f09bab3956a81fe1dc81bf3ce991e3c83d1))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- replace basio addon with bashio apps ([`2caaf920`](https://github.com/FaserF/hassio-addons/commit/2caaf920939dbb61243d2ed1e8f63518a3199aa9))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 2.3.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update cloudflare/cloudflared Docker tag to v2026.1.2 [skip-tests] (#613) [skip-tests] ([`6a278fce`](https://github.com/FaserF/hassio-addons/commit/6a278fcef3ee9815f0fcfcef47338f06e16cd1f9))
- Update Dockerfile ([`146116c2`](https://github.com/FaserF/hassio-addons/commit/146116c2fe6cb52ae79ee7b922c730e7a0635f2d))
- Update Dockerfile ([`5be5adb4`](https://github.com/FaserF/hassio-addons/commit/5be5adb4d4467f068ebf1161c7e6fd9bd64b6777))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))
- ⬆️ Update cloudflare/cloudflared Docker tag to v2026 [skip-tests] (#597) [skip-tests] ([`41ea9ce8`](https://github.com/FaserF/hassio-addons/commit/41ea9ce8d61cb57125bea4a7c24f90b7fb413cbb))
- ⬆️ Update coredns/coredns Docker tag to v1.14.1 [skip-tests] (#589) [skip-tests] ([`5276dd24`](https://github.com/FaserF/hassio-addons/commit/5276dd247dc4e733f67e398e1fc36c960286d8fb))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))

## 2.2.1 (2026-01-14)

### 📦 Dependencies

- Update run.sh ([`ed34685e`](https://github.com/FaserF/hassio-addons/commit/ed34685e4ac13e67c17008ce0399a664b5e5457c))

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

## 2.2.0 (2026-01-11)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`1838d16f`](https://github.com/FaserF/hassio-addons/commit/1838d16fd800bde467c70b033ad03e9e600e2891))
- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`45cce6a5`](https://github.com/FaserF/hassio-addons/commit/45cce6a58c18be63d2954957542c8c12e3d05280))

### ✨ Features

- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

### 🐛 Bug Fixes

- Improved database initialization and resolved CI pipeline issues ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))
- Resolved CI workflow deployment errors ([`4e31bcdc`](https://github.com/FaserF/hassio-addons/commit/4e31bcdc3025f30797b5ce1f0b220d06b22db35f))

### 📌 Release Note

- new db reset option & log level improved/added

## 2.1.5 (2026-01-11)

### 🐛 Bug Fixes

- App startup fixes ([`7eda3968`](https://github.com/FaserF/hassio-addons/commit/7eda3968f00c7dbfec6f8d138035f2a34566ebb5))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`cdc7143c`](https://github.com/FaserF/hassio-addons/commit/cdc7143ca2531fdf41778e43e852faee4cd49880))

### 📌 Release Note

- App startup fixes

## 2.1.4 (2026-01-10)

### 🔧 Changes

- Update run.sh ([`ed34685e`](https://github.com/FaserF/hassio-addons/commit/ed34685e4ac13e67c17008ce0399a664b5e5457c))

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`b8c86b04`](https://github.com/FaserF/hassio-addons/commit/b8c86b04f6c1aa1763bf7c7c57072bd2b7591b10))

### 📌 Release Note

- general background fixes and stability improvements

## 2.1.3 (2026-01-10)

### 🎨 Style

- auto-fix (prettier,markdownlint) ([`9d0bb13`](https://github.com/FaserF/hassio-addons/commit/9d0bb134235785ead2aeaee2553b8011acd52478))

### 📌 Release Note

- general App improvements & startup fixes

## 2.1.2 (2026-01-09)

### 📦 Dependencies

- 🚀 release(n8n): version bump [skip-tests] ([`09fb196`](https://github.com/FaserF/hassio-addons/commit/09fb1968338774fcd193caa4e33f80a7cb5cad81))

### 📌 Release Note

- bug fixes and startup improvements

## 2.1.1 (2026-01-09)

### 🎨 Style

- auto-fix (shfmt,black,isort,prettier,markdownlint) ([`72718f5`](https://github.com/FaserF/hassio-addons/commit/72718f5cfc149f65ec936797326b6782ef996461))

### 📌 Release Note

- General App structure improvements and startup bug fixes

## 2.1.0 (2026-01-06)

### 📦 Dependencies

- Update run.sh ([`b3fc648`](https://github.com/FaserF/hassio-addons/commit/b3fc648923c63183c25fd720abd47c88112bc5b3))

### 📌 Release Note

- Manual release via Orchestrator

## 2.0.0 (2026-01-03)

🎉 **Happy New Year 2026!** 🎉

### 🎉 Major Release - Unified App Update

All Apps have been unified, updated, and many bugs have been fixed. Many Apps have been partially or completely rewritten to improve stability, performance, and maintainability.

#### Important Information

- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel.
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps.
- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps.

This release represents a significant effort to standardize and improve all Apps in the repository.

---

### 📦 Dependencies

- Update orchestrator-release.yaml ([`4774494`](https://github.com/FaserF/hassio-addons/commit/477449414ddf817f9297c2ac38ade8009b69ae12))

### 📋 Major Release - Changes

- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps. (Manual)
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps. (Manual)
- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel. (Manual)

### 📌 Release Note

- Manual release via Orchestrator
