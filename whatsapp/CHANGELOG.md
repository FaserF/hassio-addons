# Changelog

## 2.3.5-dev-20270101-0107-feda471 (2027-01-02)

> 🚀 **Latest Edge Update Trigger:** **Auto-update documentation standards** ([`fdc84f163`](https://github.com/FaserF/hassio-addons/commit/fdc84f163))

### 🐛 Bug Fixes

- **docs,ci:** Fix [#1668](https://github.com/FaserF/hassio-addons/issues/1668) docs links, drop link-checker workarounds, pass addon_slug to live test ([#1678](https://github.com/FaserF/hassio-addons/issues/1678)) ([ed2c65555](https://github.com/FaserF/hassio-addons/commit/ed2c65555))

## 2.3.4 (2027-01-01)

### ✨ New Features

- **github-api:** Centralize GitHub API helper, optional token, and HA Sentinel proxy ([3c0cb8412](https://github.com/FaserF/hassio-addons/commit/3c0cb8412))
- **media-hub:** Add offline sync outbox, extension bundle manifest, and android-tv deprecation ([#1623](https://github.com/FaserF/hassio-addons/issues/1623)) ([5ce6bead6](https://github.com/FaserF/hassio-addons/commit/5ce6bead6))

### 🐛 Bug Fixes

- **security:** Address CodeQL alerts and bump minimatch to 11.0.31 ([#1664](https://github.com/FaserF/hassio-addons/issues/1664)) ([644d2564f](https://github.com/FaserF/hassio-addons/commit/644d2564f))
- **whatsapp:** Webhook retries, sharp CPU guard, API token endpoint/UI, group participants ([#1662](https://github.com/FaserF/hassio-addons/issues/1662)) ([f9eb30e6a](https://github.com/FaserF/hassio-addons/commit/f9eb30e6a))
- **whatsapp:** Implement ha-app-welcome/sponsor, update help, dedupe normalizeJid (2.3.4) ([17061983c](https://github.com/FaserF/hassio-addons/commit/17061983c))
- **security:** Remediate whatsapp npm & CodeQL alerts and support alert-backed Scrum cards ([24d1620dd](https://github.com/FaserF/hassio-addons/commit/24d1620dd))
- **ci,lint:** Bump template_ref to v12, silence SC2329 & UX allow-markers, fix AGENTS.md case & wiki.js Dockerfile version ([02083aa04](https://github.com/FaserF/hassio-addons/commit/02083aa04))
- **fleet:** Fix supervisor URLs, add hassio_api/boot_loop_lock, scrub private URLs, tighten privileges ([0b333704b](https://github.com/FaserF/hassio-addons/commit/0b333704b))
- **update:** Sync bash version normalizer fix from repo-template ([9218cea18](https://github.com/FaserF/hassio-addons/commit/9218cea18))
- **whatsapp:** Add lit peer dependency for @faserf/ui-core web build ([aab0e6db8](https://github.com/FaserF/hassio-addons/commit/aab0e6db8))
- **whatsapp:** Add @faserf/update-client dependency for web build ([06da8f138](https://github.com/FaserF/hassio-addons/commit/06da8f138))
- **privacy:** Remove private tailnet IP/domain from whatsapp/app/tests/test-oidc-auth.js ([9a7ec9be4](https://github.com/FaserF/hassio-addons/commit/9a7ec9be4))
- **update:** Source-safe integration installer honouring HA_CONFIG_ROOT ([7f977c526](https://github.com/FaserF/hassio-addons/commit/7f977c526))

### 🎨 UI / Translations

- **ui:** Migrate addons to @faserf v10.0.0 tokens, remove legacy UI & duplicates ([8cf03097b](https://github.com/FaserF/hassio-addons/commit/8cf03097b))
- **ui:** Migrate media-hub/web and whatsapp/web off vendored.shared to @faserf/* packages ([76e9e86ef](https://github.com/FaserF/hassio-addons/commit/76e9e86ef))

### 📚 Documentation

- **companions:** Add companion pairing manifest, sync script, matrix, and callouts ([37930d9e8](https://github.com/FaserF/hassio-addons/commit/37930d9e8))
- **docs:** Unify FaserF ecosystem store links and add-on metadata ([032d52654](https://github.com/FaserF/hassio-addons/commit/032d52654))

### ♻️ Code Improvements

- **update:** Unify companion integration installer and release cache ([9e70ce66b](https://github.com/FaserF/hassio-addons/commit/9e70ce66b))

### 🔧 Maintenance

- **whatsapp:** Replace unused motion with framer-motion peer dep ([#1674](https://github.com/FaserF/hassio-addons/issues/1674)) ([6a541634f](https://github.com/FaserF/hassio-addons/commit/6a541634f))
- Drop emoji headings, quiet bot comments, fix docs quality ([#1673](https://github.com/FaserF/hassio-addons/issues/1673)) ([4b40a7c65](https://github.com/FaserF/hassio-addons/commit/4b40a7c65))
- **deps:** Update all non-major dependencies ([#1655](https://github.com/FaserF/hassio-addons/issues/1655)) ([ba1c8b631](https://github.com/FaserF/hassio-addons/commit/ba1c8b631))
- **deps:** Lock file maintenance ([#1657](https://github.com/FaserF/hassio-addons/issues/1657)) ([596538e29](https://github.com/FaserF/hassio-addons/commit/596538e29))
- **version:** Downgrade manual bump before automated release ([7d04706ab](https://github.com/FaserF/hassio-addons/commit/7d04706ab), [a115cb5c7](https://github.com/FaserF/hassio-addons/commit/a115cb5c7))
- **deps:** Update ghcr.io/hassio-addons/base docker tag to v22 ([#1597](https://github.com/FaserF/hassio-addons/issues/1597)) ([7ac59f742](https://github.com/FaserF/hassio-addons/commit/7ac59f742))
- **deps:** Replace dependency framer-motion with motion ^12.0.0 ([#1585](https://github.com/FaserF/hassio-addons/issues/1585)) ([a9d0ef361](https://github.com/FaserF/hassio-addons/commit/a9d0ef361))

## 2.3.3 (2026-12-22)

### 🐛 Bug Fixes

- **whatsapp:** Keep mDNS discovery active until HA integration connects (Fixes [#1617](https://github.com/FaserF/hassio-addons/issues/1617)) ([eb08efc3b](https://github.com/FaserF/hassio-addons/commit/eb08efc3b))

### 🔧 Maintenance

- **deps:** Update dependency @whiskeysockets/baileys to v7.3.0 ([#1570](https://github.com/FaserF/hassio-addons/issues/1570)) ([3e75eb483](https://github.com/FaserF/hassio-addons/commit/3e75eb483))
- **deps:** Update dependency lucide-react to v1 ([#1602](https://github.com/FaserF/hassio-addons/issues/1602)) ([69205c542](https://github.com/FaserF/hassio-addons/commit/69205c542))
- ⬆️ Update dependency brace-expansion to v5.1.6 ([#1558](https://github.com/FaserF/hassio-addons/issues/1558)) ([5e456d1ff](https://github.com/FaserF/hassio-addons/commit/5e456d1ff))

### 📦 Other Changes

- Bump parse5 ([#1616](https://github.com/FaserF/hassio-addons/issues/1616)) ([7a8c9d374](https://github.com/FaserF/hassio-addons/commit/7a8c9d374))

## 2.3.2 (2026-12-22)

### ✨ New Features

- **whatsapp:** Add French translation ([#1612](https://github.com/FaserF/hassio-addons/issues/1612)) ([21aa7e738](https://github.com/FaserF/hassio-addons/commit/21aa7e738)) (@jonathan8233perso-creator)
- **addons:** Graduate 5 addons to stable, move epicgamesfree to .dev, sync v6.2 UI, fix whatsapp LID and antigravity cli_updater ([454277ac5](https://github.com/FaserF/hassio-addons/commit/454277ac5))
- **ui,pwa:** Sync repo-template v3.0.0 and migrate whatsapp + media-hub to PWA ([4a3f420a6](https://github.com/FaserF/hassio-addons/commit/4a3f420a6))
- Improve OIDC and HA SSO support ([652a6f8a7](https://github.com/FaserF/hassio-addons/commit/652a6f8a7))
- **whatsapp:** Update OIDC/RBAC config and translations ([7fabc0ae9](https://github.com/FaserF/hassio-addons/commit/7fabc0ae9))
- **whatsapp,ui:** Migrate WhatsApp Add-on UI to repo-template React 19 + Tailwind v4 addon-ui ([45ff918a2](https://github.com/FaserF/hassio-addons/commit/45ff918a2))
- **whatsapp:** Add optional native OIDC (PKCE S256) SSO for Docker and HA add-on ([9d16278e8](https://github.com/FaserF/hassio-addons/commit/9d16278e8))

### 🐛 Bug Fixes

- **whatsapp:** Remove unused Lit files from vendored ui-core (match media-hub pure entry) ([9af0c22cf](https://github.com/FaserF/hassio-addons/commit/9af0c22cf))
- **whatsapp:** Vendor shared UI modules inside Docker build context (fixes [#1611](https://github.com/FaserF/hassio-addons/issues/1611), FaserF/ha-whatsapp#177) ([756a74f25](https://github.com/FaserF/hassio-addons/commit/756a74f25))

### 🎨 UI / Translations

- **ui:** Adopt @faserf/tokens & @faserf/addon-ui ^2.1.0 in web UIs ([8191fbb11](https://github.com/FaserF/hassio-addons/commit/8191fbb11))

### 📚 Documentation

- **docs:** Fix MD041 and MD001 markdownlint issues ([389f288aa](https://github.com/FaserF/hassio-addons/commit/389f288aa))

### ♻️ Code Improvements

- Enforce universal 500-line file limit ([0ea6bafc9](https://github.com/FaserF/hassio-addons/commit/0ea6bafc9))

### 🔧 Maintenance

- **addons:** Sync vendored FaserF tokens to v8.0.6 in media-hub and whatsapp ([2dee92d70](https://github.com/FaserF/hassio-addons/commit/2dee92d70))
- ⬆️ Update dependency playwright to v1.66.1 ([#1577](https://github.com/FaserF/hassio-addons/issues/1577)) ([57409540d](https://github.com/FaserF/hassio-addons/commit/57409540d))
- ⬆️ Update dependency fastapi to v0.168.3 ([#1566](https://github.com/FaserF/hassio-addons/issues/1566)) ([5e5d92967](https://github.com/FaserF/hassio-addons/commit/5e5d92967))
- **v5:** Sync template workflows to @v5 and apply v5 token foundation ([96ce0533e](https://github.com/FaserF/hassio-addons/commit/96ce0533e))

## 2.3.1 (2026-12-17)

### ✨ New Features

- **whatsapp:** Add optional native OIDC (PKCE S256) SSO for Docker and HA add-on ([9d16278e8](https://github.com/FaserF/hassio-addons/commit/9d16278e8))
- **whatsapp:** Filter incoming media before download and clean up after processing ([#1535](https://github.com/FaserF/hassio-addons/issues/1535)) ([1f8bdac3c](https://github.com/FaserF/hassio-addons/commit/1f8bdac3c)) (@D144)

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))

### 🔧 Maintenance

- ⬆️ Update dependency brace-expansion to v5.1.5 ([#1542](https://github.com/FaserF/hassio-addons/issues/1542)) ([8b80108d6](https://github.com/FaserF/hassio-addons/commit/8b80108d6))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))

## 2.3.0 (2026-12-17)

### ✨ New Features

- **whatsapp:** Filter incoming media before download and clean up after processing ([#1535](https://github.com/FaserF/hassio-addons/issues/1535)) ([1f8bdac3c](https://github.com/FaserF/hassio-addons/commit/1f8bdac3c)) (@D144)

### 🐛 Bug Fixes

- **security:** Resolve Dependabot and Code Scanning alerts across add-ons ([c08dbf8e6](https://github.com/FaserF/hassio-addons/commit/c08dbf8e6))

### 🔧 Maintenance

- ⬆️ Update dependency brace-expansion to v5.1.5 ([#1542](https://github.com/FaserF/hassio-addons/issues/1542)) ([8b80108d6](https://github.com/FaserF/hassio-addons/commit/8b80108d6))
- ⬆️ Update dependency uvicorn to v0.58.0 ([#1544](https://github.com/FaserF/hassio-addons/issues/1544)) ([1f85a27ea](https://github.com/FaserF/hassio-addons/commit/1f85a27ea))

### 📌 Release Note

- Synchronized release with FaserF/ha-whatsapp v2.3.0

## 2.2.7 (2026-12-16)

### ✨ New Features

- **auth,oidc:** Add optional OIDC SSO, MCP metadata proxy, oauth2-proxy toggles, and remove wealth_ui ([cbf640457](https://github.com/FaserF/hassio-addons/commit/cbf640457))
- **ingress:** Prefer X-Forwarded-Prefix with X-Ingress-Path fallback ([036e97072](https://github.com/FaserF/hassio-addons/commit/036e97072))

### 🐛 Bug Fixes

- Small fixes and improvements ([4340db8ea](https://github.com/FaserF/hassio-addons/commit/4340db8ea))

### 🔧 Maintenance

- ⬆️ Update dependency @whiskeysockets/baileys to v7.2.3 ([#1527](https://github.com/FaserF/hassio-addons/issues/1527)) ([3c748ca48](https://github.com/FaserF/hassio-addons/commit/3c748ca48))

## 2.2.6 (2026-12-14)

### 🐛 Bug Fixes

- **whatsapp:** Stop injecting extraAttrs into 1:1/group stanzas (fixes 479), prune upstreamed 7.2.2 patches, and fix Web UI LID JID mismatch ([5bbc7b1e8](https://github.com/FaserF/hassio-addons/commit/5bbc7b1e8))
- **deprecation:** Only inject auto-migration/stop block into deprecated add-ons (clean whatsapp run script) ([1025356a8](https://github.com/FaserF/hassio-addons/commit/1025356a8))

### 🔧 Maintenance

- ⬆️ Update dependency fastapi to v0.168.1 ([#1514](https://github.com/FaserF/hassio-addons/issues/1514)) ([628fc0b44](https://github.com/FaserF/hassio-addons/commit/628fc0b44))

### 📌 Release Note

- Synchronized release with FaserF/ha-whatsapp v2.2.6

## 2.2.5 (2026-12-14)

### 🐛 Bug Fixes

- **whatsapp:** Deduplicate 1:1 USync devices and fix newsletter thumbnailDirectPath ([#1479](https://github.com/FaserF/hassio-addons/issues/1479)) ([70e35507b](https://github.com/FaserF/hassio-addons/commit/70e35507b))

### 🔧 Maintenance

- ⬆️ Update dependency @whiskeysockets/baileys to v7.2.2 ([#1508](https://github.com/FaserF/hassio-addons/issues/1508)) ([87da56718](https://github.com/FaserF/hassio-addons/commit/87da56718))
- ⬆️ Update dependency uvicorn to v0.57.0 ([#1511](https://github.com/FaserF/hassio-addons/issues/1511)) ([441345562](https://github.com/FaserF/hassio-addons/commit/441345562))
- ⬆️ Update dependency fastapi to v0.168.0 ([#1483](https://github.com/FaserF/hassio-addons/issues/1483)) ([4e0b1551d](https://github.com/FaserF/hassio-addons/commit/4e0b1551d))

## 2.2.4 (2026-12-11)

### 🐛 Bug Fixes

- **whatsapp:** Resolve LID addressing for DMs/media (479), send_status recipients, and reset_session Supervisor API ([de0692fb](https://github.com/FaserF/hassio-addons/commit/de0692fb))

### 🔧 Maintenance

- ⬆️ Update dependency @whiskeysockets/baileys to v7.2.1 ([#1487](https://github.com/FaserF/hassio-addons/issues/1487)) ([d22e8d8a](https://github.com/FaserF/hassio-addons/commit/d22e8d8a))
- ⬆️ Update dependency playwright to v1.66.0 ([#1486](https://github.com/FaserF/hassio-addons/issues/1486)) ([636a2721](https://github.com/FaserF/hassio-addons/commit/636a2721))
- ⬆️ Update dependency express-rate-limit to v8.7.6 ([#1480](https://github.com/FaserF/hassio-addons/issues/1480)) ([7c27ed23](https://github.com/FaserF/hassio-addons/commit/7c27ed23))
- **whatsapp:** Remove upstreamed Baileys handleStatus patch for v7.2.0 ([e2841c00](https://github.com/FaserF/hassio-addons/commit/e2841c00))
- ⬆️ Update dependency lru-cache to v11.6.0 ([#1478](https://github.com/FaserF/hassio-addons/issues/1478)) ([668fa19a](https://github.com/FaserF/hassio-addons/commit/668fa19a))

## 2.2.3 (2026-12-09)

### 🔧 Maintenance

- ⬆️ Update dependency @whiskeysockets/baileys to v7.2.0 ([#1470](https://github.com/FaserF/hassio-addons/issues/1470)) ([54f92e2e](https://github.com/FaserF/hassio-addons/commit/54f92e2e))

### 🔄 CI / CD

- **ci:** Fix MD032 blanks around PHP module lists, add pytest-asyncio, and read Baileys version dynamically in test ([efa783c7](https://github.com/FaserF/hassio-addons/commit/efa783c7))

## 2.2.2 (2026-12-09)

### 🐛 Bug Fixes

- Resolve [#1455](https://github.com/FaserF/hassio-addons/issues/1455) - WhatsApp: send_status posts to status@broadcast with 0 recipients – Status never visible ([#1456](https://github.com/FaserF/hassio-addons/issues/1456)) ([3a8f6448](https://github.com/FaserF/hassio-addons/commit/3a8f6448))
- **ci,renovate:** Unblock Baileys PRs by raising prConcurrentLimit and fixing ShellCheck SC2336 ([8b4047a6](https://github.com/FaserF/hassio-addons/commit/8b4047a6))

### 🔧 Maintenance

- ⬆️ Update dependency @whiskeysockets/baileys to v7.1.1 ([#1452](https://github.com/FaserF/hassio-addons/issues/1452)) ([a38ae420](https://github.com/FaserF/hassio-addons/commit/a38ae420))
- ⬆️ Update dependency uvicorn to v0.56.0 ([#1467](https://github.com/FaserF/hassio-addons/issues/1467)) ([a10bab0b](https://github.com/FaserF/hassio-addons/commit/a10bab0b))
- ⬆️ Update dependency playwright to v1.65.3 ([#1429](https://github.com/FaserF/hassio-addons/issues/1429)) ([aed2e9df](https://github.com/FaserF/hassio-addons/commit/aed2e9df))
- ⬆️ Update dependency brace-expansion to v5.1.4 ([#1461](https://github.com/FaserF/hassio-addons/issues/1461)) ([7db39c47](https://github.com/FaserF/hassio-addons/commit/7db39c47))

## 2.2.1 (2026-12-04)

### 🐛 Bug Fixes

- **whatsapp:** Update Baileys to v7.0.2, guard getMessage fromMe, and prevent watchdog reconnect race ([2d86cdc4](https://github.com/FaserF/hassio-addons/commit/2d86cdc4))

### 📚 Documentation

- Docs,feat(marketplace,nginx): modernize HA Apps Marketplace, READMEs, DOCS.md & nginx stream_transcoder ([2b4a263b](https://github.com/FaserF/hassio-addons/commit/2b4a263b))

### 🔧 Maintenance

- ⬆️ Update dependency link-preview-js to v6.0.1 ([#1436](https://github.com/FaserF/hassio-addons/issues/1436)) ([2faae663](https://github.com/FaserF/hassio-addons/commit/2faae663))

## 2.2.0 (2026-12-01)

### ✨ Features

- expose baileys channel and uptime in stats, silence keepalive log spam, add tests ([`0e538e73`](https://github.com/FaserF/hassio-addons/commit/0e538e737c01b928285584233ec7c29d0ca8b510))
- upgrade Baileys to stable 7.0.0, remove jimp peer conflict, and enforce stable/rc/prerelease tiers ([`3ab88181`](https://github.com/FaserF/hassio-addons/commit/3ab88181ff8a951d7507fa82d27eef3be8c0d3a9))

### 🐛 Bug Fixes

- ack top-level status stanzas and expose disconnect reason (fixes FaserF/ha-whatsapp#136, fixes #1300) ([`dc9778b8`](https://github.com/FaserF/hassio-addons/commit/dc9778b88750321756274891a00763e644528f14))
- remove duplicated closing brace causing SyntaxError in messaging.js ([`6609db60`](https://github.com/FaserF/hassio-addons/commit/6609db606b42153cbf80b3114eaa66c78f62790b))
- sanitize all image URLs in /send_image to prevent SSRF ([`ef5df544`](https://github.com/FaserF/hassio-addons/commit/ef5df544735f109dab505cdb5b3483d5bc18f0d2))
- prevent SSRF vulnerability in /send_image route ([`6dd89c2a`](https://github.com/FaserF/hassio-addons/commit/6dd89c2aec11ae815dc8e288596a17b988dbbb3f))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.12](https://github.com/hassio-addons/addon-base/releases/tag/21.0.12) (#1405) ([`2756ef60`](https://github.com/FaserF/hassio-addons/commit/2756ef60b93ccdb66919836f51b098aaa6736b12))
- ⬆️ Update dependency uvicorn to v0.55.0 (#1420) ([`e6a8dc2f`](https://github.com/FaserF/hassio-addons/commit/e6a8dc2f84d4046c3a34d114e8f652e55c623add))
- ⬆️ Update dependency brace-expansion to v5.1.2 ([`8c7b4bbd`](https://github.com/FaserF/hassio-addons/commit/8c7b4bbdf8ef8bf15ab5fc0c197230e946f9c9c6))
- ⬆️ Update dependency brace-expansion to v5.1.2 (#1422) ([`79df2fe3`](https://github.com/FaserF/hassio-addons/commit/79df2fe39f45e02f972f69b34eddd99e62606414))
- ⬆️ Update dependency eslint to v10.16.0 (#1417) ([`7119b791`](https://github.com/FaserF/hassio-addons/commit/7119b791c5b0bccbb0bec2338d6cb3bea359c8ed))
- ⬆️ Update dependency jimp to v2 (#1401) ([`bfac253a`](https://github.com/FaserF/hassio-addons/commit/bfac253ae7cccd25f823008f14079c2508427fca))
- ⬆️ Update dependency brace-expansion to v5.1.0 (#1399) ([`3f5bad16`](https://github.com/FaserF/hassio-addons/commit/3f5bad16f19c593bba1521441d9452c3d7433ef7))
- ⬆️ Update dependency jimp to v1.7.0 (#1393) ([`b44194ad`](https://github.com/FaserF/hassio-addons/commit/b44194adc632d3a656bf684779a6586ca45aa999))
- ⬆️ Update dependency express-rate-limit to v8.7.5 (#1366) ([`09b39ae4`](https://github.com/FaserF/hassio-addons/commit/09b39ae4f890ffee49fe92550b44276774aaefda))
- ⬆️ Update dependency fastapi to v0.165.0 ([`4d371c6d`](https://github.com/FaserF/hassio-addons/commit/4d371c6dcf9d58bcb3fb0b1dcbe6a31b45559722))
- ⬆️ Update dependency fastapi to v0.164.0 (#1362) ([`fb0db6ac`](https://github.com/FaserF/hassio-addons/commit/fb0db6acc6c53a84936467f741a86878c90d530f))

### 🚀 Other

- document incoming reaction events (#1353) ([`cf9e2db7`](https://github.com/FaserF/hassio-addons/commit/cf9e2db74a5c85bfaf04c0fb4366ad97e460d3ce))

## 2.1.10 (2026-11-15)

### ✨ Features

- add socket watchdog and bypass rate limit for authenticated API (fixes FaserF/ha-whatsapp#114) ([`01f4cf29`](https://github.com/FaserF/hassio-addons/commit/01f4cf2977abb8082eef0acd6d4436c8a64560cd))

### 🐛 Bug Fixes

- clear stale credentials on 401 logged out and fix QR generation (fixes #1336) ([`100a8909`](https://github.com/FaserF/hassio-addons/commit/100a89094fdff37d711939447ca7984b25d0e528))
- support channel media uploads and unencrypted forwarding (fixes FaserF/ha-whatsapp#127) ([`6483313f`](https://github.com/FaserF/hassio-addons/commit/6483313f50d789a6a7dfae6d9a7287ab6794e7ce))
- prevent boot loop and timeout failures during system boot (fixes FaserF/ha-whatsapp#128) ([`7b79dc86`](https://github.com/FaserF/hassio-addons/commit/7b79dc8658cbb9d657fec2e7d40dc3d94d34aa40))
- support ephemeral expiration in message sending and chat cache (fixes FaserF/ha-whatsapp#129) ([`d5cf7f98`](https://github.com/FaserF/hassio-addons/commit/d5cf7f98a489520cf13efc084b70c1510adab209))
- filter out undefined events before queueing ([`72398042`](https://github.com/FaserF/hassio-addons/commit/72398042ed3c48a82804ccd01b86245a566365d9))

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.163.1 ([`2d19d3bc`](https://github.com/FaserF/hassio-addons/commit/2d19d3bcbb28fbe0f71265fb0df2894016ab407a))
- bump the npm_and_yarn group across 1 directory with 2 updates (#1332) ([`7e1e1e6e`](https://github.com/FaserF/hassio-addons/commit/7e1e1e6e465949c29164c30198df49b2f7199001))
- ⬆️ Update dependency link-preview-js to v6 (#1329) ([`6b69c929`](https://github.com/FaserF/hassio-addons/commit/6b69c92934adbcab5ef39ffa88289b98dbc01ef4))
- ⬆️ Update dependency playwright to v1.65.2 (#1326) ([`9b646bf9`](https://github.com/FaserF/hassio-addons/commit/9b646bf9e4570bd8fe4b88e59d1c30befb56b852))
- ⬆️ Update dependency eslint to v10.15.0 (#1325) ([`fe8b6d39`](https://github.com/FaserF/hassio-addons/commit/fe8b6d39d1e3f965d7a37465fe3785a180401d81))
- ⬆️ Update dependency link-preview-js to v5.0.2 ([`703f6b83`](https://github.com/FaserF/hassio-addons/commit/703f6b831265af5451f7e960316bbb977067e9ce))

## 2.1.9 (2026-11-12)

### ✨ Features

- support mentions in /send_message (#1264) ([`30a5bf0d`](https://github.com/FaserF/hassio-addons/commit/30a5bf0d9b11be50d1be3fe2d88291848d970cb1))

### 🐛 Bug Fixes

- patch dependabot vulnerabilities, resolve pip/shellcheck errors, and harden CI scripts ([`5ba80e9a`](https://github.com/FaserF/hassio-addons/commit/5ba80e9a6720725d951397f209a52a1432e243f0))
- handle underscore mentions, JID normalization and Italian trunk zero ([`67890cf4`](https://github.com/FaserF/hassio-addons/commit/67890cf48ade4fc09036e180194e254c6529ba82))
- prevent aggressive credential deletion on session disconnect ([`a3a56737`](https://github.com/FaserF/hassio-addons/commit/a3a56737e34e00368ce055e904ce7e001175063d))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`126087ce`](https://github.com/FaserF/hassio-addons/commit/126087ce0f4ac26b3f19ae1190011d721da01871))
- ⬆️ Update dependency playwright to v1.65.0 (#1306) ([`b3aab790`](https://github.com/FaserF/hassio-addons/commit/b3aab790b9517407998b6d3bca0ba7f47a4b3907))
- ⬆️ Update dependency express-rate-limit to v8.7.4 (#1303) ([`ab736466`](https://github.com/FaserF/hassio-addons/commit/ab7364669ac04befec93721837e200385430f53e))
- ⬆️ Update dependency fastapi to v0.162.2 (#1294) ([`1591d2c0`](https://github.com/FaserF/hassio-addons/commit/1591d2c0b76ee0e65ae1b5283eee74d551ae7b98))
- ⬆️ Update dependency globals to v17.14.0 (#1268) ([`6021afea`](https://github.com/FaserF/hassio-addons/commit/6021afea26af31d9dacef00e52da3763d031f4eb))
- ⬆️ Update dependency express-rate-limit to v8.7.3 (#1271) ([`eed91c26`](https://github.com/FaserF/hassio-addons/commit/eed91c26dae837bb46e60c8e70708e420f13310b))

## 2.1.8 (2026-11-02)

### 🐛 Bug Fixes

- forward parsed body and track sessions in MCP SSE transport (fixes #1227) ([`c42d466c`](https://github.com/FaserF/hassio-addons/commit/c42d466c297e8e8fa2e5a2314a3a67c06359f4c8))
- resolve CodeQL missing rate limiting on MCP routes and patch Zod DoS advisory ([`6e3f130b`](https://github.com/FaserF/hassio-addons/commit/6e3f130b592bc6f98f35fff0fad0fc997681d70a))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.10](https://github.com/hassio-addons/addon-base/releases/tag/21.0.10) (#1249) ([`9e8edc58`](https://github.com/FaserF/hassio-addons/commit/9e8edc584addd18c3afcb56e0e89bfb19f03fd49))
- update HACS references to Home Assistant Marketplace ([`a2fac9c1`](https://github.com/FaserF/hassio-addons/commit/a2fac9c1bc9bec6194293c8e14f116aad5ae9268))
- ⬆️ Update dependency eslint to v10.14.0 (#1259) ([`9963a7a4`](https://github.com/FaserF/hassio-addons/commit/9963a7a41d46df9d8ecf8d63adbae5c2fed2a237))
- ⬆️ Update dependency express-rate-limit to v8.7.2 (#1257) ([`59de5b13`](https://github.com/FaserF/hassio-addons/commit/59de5b13adaf78c1db0f2f9c382e2091fe7ce530))
- ⬆️ Update dependency node to v26 (#1253) ([`1a52992b`](https://github.com/FaserF/hassio-addons/commit/1a52992b45ae9af410554696aa9af2770fce6282))

## 2.1.7 (2026-10-24)

### ✨ Features

- support custom OPENAI_BASE_URL and OmniRoute cascading in WhatsApp Gateway ([`9d26e501`](https://github.com/FaserF/hassio-addons/commit/9d26e501a86dc80437c7f395920dc872046a5348))

### 🐛 Bug Fixes

- correct payload for pin and unpin message endpoints ([`616c73d6`](https://github.com/FaserF/hassio-addons/commit/616c73d6d1eab0cd39fe527c38ddb5803894fd94))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`a71a0f24`](https://github.com/FaserF/hassio-addons/commit/a71a0f24f4b8e347a94e4dce7d37511ce2cfa561))
- ⬆️ Update dependency fastapi to v0.162.0 (#1231) ([`8d303f2b`](https://github.com/FaserF/hassio-addons/commit/8d303f2b4cea3842b8da8e3b24662c5190682586))
- build(deps): bump ip-address from 10.7.2 to 10.7.4 in /whatsapp/app in the npm_and_yarn group across 1 directory (#1230) ([`9d41cb83`](https://github.com/FaserF/hassio-addons/commit/9d41cb830ca6d32f25c566374fba2b3f7c0dd567))
- ⬆️ Update dependency @modelcontextprotocol/sdk to v1.32.2 (#1228) ([`f55f7d37`](https://github.com/FaserF/hassio-addons/commit/f55f7d37d9bbe30e69559a34c51c9c0e162fce95))
- ⬆️ Update dependency fastapi to v0.161.1 (#1223) ([`cbb3b5a6`](https://github.com/FaserF/hassio-addons/commit/cbb3b5a6f1b056e521d580d0869cfe1d8a3a5844))
- ⬆️ Update dependency playwright to v1.64.1 (#1220) ([`f6db8136`](https://github.com/FaserF/hassio-addons/commit/f6db8136ac7ff807c0f7878d7f30050d90953a07))
- ⬆️ Update dependency fastapi to v0.159.1 (#1213) ([`575087d4`](https://github.com/FaserF/hassio-addons/commit/575087d4d4165de0c1d203aab5845fe6928d6424))
- ⬆️ Update dependency fastapi to v0.157.0 (#1209) ([`6842ed95`](https://github.com/FaserF/hassio-addons/commit/6842ed9598f86d5ec8c3e4cc7d969024dab7d3c7))
- ⬆️ Update dependency fastapi to v0.156.8 (#1208) ([`3ad18bc8`](https://github.com/FaserF/hassio-addons/commit/3ad18bc8472a5ac9a8570d8d34ef25dbef8422af))
- ⬆️ Update dependency fastapi to v0.156.4 (#1204) ([`9e9c5314`](https://github.com/FaserF/hassio-addons/commit/9e9c531479c7cd689b51ef8cb1c843fd88d04b24))
- ⬆️ Update dependency fastapi to v0.155.0 (#1203) ([`af5221cf`](https://github.com/FaserF/hassio-addons/commit/af5221cf27f061b2c0820367e600a4052016c185))
- ⬆️ Update dependency fastapi to v0.151.0 (#1201) ([`86085f71`](https://github.com/FaserF/hassio-addons/commit/86085f7152e616c0feb05688f0646ad0c88588e6))
- ⬆️ Update dependency fastapi to v0.150.0 (#1199) ([`49ac326e`](https://github.com/FaserF/hassio-addons/commit/49ac326e5ac729c6e13cc815447f736490894995))
- ⬆️ Update dependency fastapi to v0.148.0 (#1197) ([`8906294f`](https://github.com/FaserF/hassio-addons/commit/8906294f433a6732e040bec1fea0ee0dca4e0b7c))
- ⬆️ Update dependency fastapi to v0.147.0 (#1196) ([`3b0785a7`](https://github.com/FaserF/hassio-addons/commit/3b0785a78bcf8b1bf428cbcb59c2e97677d9449a))

## 2.1.6 (2026-10-15)

### ✨ Features

- add mcp support ([`030fa111`](https://github.com/FaserF/hassio-addons/commit/030fa111b0229f1e68490e693974d54fb1ff9db2))
- add Italian (it) localization (#1161) ([`06157f36`](https://github.com/FaserF/hassio-addons/commit/06157f36ce0b4b86df1266451e7d2c63a282c5e5))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.8](https://github.com/hassio-addons/addon-base/releases/tag/21.0.8) (#1143) ([`fb91491d`](https://github.com/FaserF/hassio-addons/commit/fb91491d911770ad22afeb32af7db9ed69a05be1))
- ⬆️ Update dependency fastapi to v0.143.2 (#1182) ([`175552c5`](https://github.com/FaserF/hassio-addons/commit/175552c59a7c8253fa7c0abfecf7c28b52fabac5))
- ⬆️ Update dependency link-preview-js to v5.0.1 (#1177) ([`d1e37133`](https://github.com/FaserF/hassio-addons/commit/d1e371330f81d687a896695c02eb3c4245870eef))
- ⬆️ Update dependency fastapi to v0.143.1 (#1176) ([`f747630c`](https://github.com/FaserF/hassio-addons/commit/f747630c84f9656d26f94141e6e2f14b37b121ed))
- ⬆️ Update dependency playwright to v1.64.0 (#1171) ([`813c8430`](https://github.com/FaserF/hassio-addons/commit/813c8430606735ae2267b7dfd116d4954681b7b6))
- ⬆️ Update dependency express to v5.3.0 (#1153) ([`15c1ee70`](https://github.com/FaserF/hassio-addons/commit/15c1ee706477b2b4c827a9fb9a08dd9a89cbea04))
- bump music-metadata from 11.13.0 to 11.16.1 in /whatsapp/app in the npm_and_yarn group across 1 directory (#1152) ([`a26a4e4c`](https://github.com/FaserF/hassio-addons/commit/a26a4e4cee53870b78ae3b6a9e6d3016a95a4bf5))
- ⬆️ Update dependency fastapi to v0.143.0 (#1150) ([`f870e2be`](https://github.com/FaserF/hassio-addons/commit/f870e2beab5ee78cefb2b28c6cfbd36445bded25))
- ⬆️ Update dependency fastapi to v0.142.4 (#1144) ([`5a8d213b`](https://github.com/FaserF/hassio-addons/commit/5a8d213bdcb9fba5ab2a4a0aebd988f4d133278f))
- bump proxy-addr from 2.0.7 to 2.0.8 in /whatsapp/app in the npm_and_yarn group across 1 directory (#1138) ([`827bd6e3`](https://github.com/FaserF/hassio-addons/commit/827bd6e34ec96aba4d5fe62f942e21b4f9207c0e))
- ⬆️ Update dependency express-rate-limit to v8.7.1 (#1137) ([`d1263d56`](https://github.com/FaserF/hassio-addons/commit/d1263d56e719a542d59308802173dc6129b84936))

## 2.1.5 (2026-10-05)

### 🐛 Bug Fixes

- restore seconds parameter for video and audio messages (FaserF/ha-whatsapp#50) ([`80252fe0`](https://github.com/FaserF/hassio-addons/commit/80252fe07b079594f26510427301a662228e4b22))
- optimize message querying and rate-limit UI avatar requests (#1130) ([`2e6902cc`](https://github.com/FaserF/hassio-addons/commit/2e6902cce050df3f3921074c3c13bc1a0866b13f))
- resolve open issues for version fetch, presence patch, media handling, and chat escaping ([`e99daa16`](https://github.com/FaserF/hassio-addons/commit/e99daa16c4d5aae40235178e1afb4919ea636e55))
- gate moderation commands and disable prefixless bare commands in private chats (#1078) ([`2ce6d3c5`](https://github.com/FaserF/hassio-addons/commit/2ce6d3c58e6495d64dc0770490979bc59270ab4e))
- resolve media thumbnail failure and track send errors (#1077) ([`6d47a9f9`](https://github.com/FaserF/hassio-addons/commit/6d47a9f92d14b4f0dc73fa521f53c6f58df813f2))
- optimize GitHub API release checking and caching (ref: FaserF/ha-whatsapp#102) ([`d23efe79`](https://github.com/FaserF/hassio-addons/commit/d23efe7920723dfad692c75c4945aa7a98af62d1))
- fix poll multiple option send ([`502365f0`](https://github.com/FaserF/hassio-addons/commit/502365f01ef27360fb9c5fe1bbb8fe48916d63a5))
- disable welcome message by default ([`81ebfda5`](https://github.com/FaserF/hassio-addons/commit/81ebfda572ac4759d6495ff818c1102f2f205bb0))

### 📦 Dependencies

- ⬆️ Update Add-on base images ([`835dff8e`](https://github.com/FaserF/hassio-addons/commit/835dff8e77d525c2bbc80c93fe500b885da641d1))
- ⬆️ Update dependency eslint to v10.12.0 (#1132) ([`d97db6ab`](https://github.com/FaserF/hassio-addons/commit/d97db6ab2a33e81f4ab50b34201f41071b02ecb3))
- ⬆️ Update dependency pino to v10.4.0 (#1131) ([`f36d6b14`](https://github.com/FaserF/hassio-addons/commit/f36d6b145d57e7f3f4cf6f356b0f9e4e4187045a))
- ⬆️ Update dependency uvicorn to v0.54.0 (#1122) ([`2537b119`](https://github.com/FaserF/hassio-addons/commit/2537b119b7441eb8398def9d3194a80b5400c062))
- ⬆️ Update dependency globals to v17.13.0 (#1119) ([`25f5e773`](https://github.com/FaserF/hassio-addons/commit/25f5e77375508cb69cd36b600c71386f670d5dc7))
- ⬆️ Update dependency sharp to v0.35.5 ([`7d298cb1`](https://github.com/FaserF/hassio-addons/commit/7d298cb1b64ddcf0e57ff582350d44f7b93dce86))
- ⬆️ Update dependency fastapi to v0.142.2 (#1112) ([`a137cfbd`](https://github.com/FaserF/hassio-addons/commit/a137cfbd7b4eda832c083f8b4dc601fa8861c51c))
- ⬆️ Update dependency fastapi to v0.142.1 (#1107) ([`acb214b8`](https://github.com/FaserF/hassio-addons/commit/acb214b8a46155870a2a73096c9d9942e19d8af7))
- ⬆️ Update dependency fastapi to v0.142.0 (#1105) ([`3d60b77f`](https://github.com/FaserF/hassio-addons/commit/3d60b77fc4ed5a13e239b472d3dfcb110ab475c6))
- build(deps): bump ip-address from 10.4.0 to 10.7.2 in /whatsapp/app in the npm_and_yarn group across 1 directory (#1095) ([`9863b989`](https://github.com/FaserF/hassio-addons/commit/9863b989624b9b90940dccd7660bf66dad13d109))
- ⬆️ Update dependency lru-cache to v11.5.3 (#1089) ([`7d3744b6`](https://github.com/FaserF/hassio-addons/commit/7d3744b675db4d067aa845070cb292051914f586))
- build(deps): bump the npm_and_yarn group across 2 directories with 2 updates (#1092) ([`b8e1765f`](https://github.com/FaserF/hassio-addons/commit/b8e1765fd5d429a8e40164b1177ee1ebb84ba08c))
- ⬆️ Update dependency eslint to v10.11.0 (#1087) ([`ba3873d3`](https://github.com/FaserF/hassio-addons/commit/ba3873d319983660bb6c5e525ae73985040ef5ab))
- ⬆️ Update dependency playwright to v1.63.0 (#1082) ([`c16d6a12`](https://github.com/FaserF/hassio-addons/commit/c16d6a124bf514d6efeeb27aa5d95352d2b75e4d))
- ⬆️ Update dependency brace-expansion to v5.0.12 (#1074) ([`7e5e0f51`](https://github.com/FaserF/hassio-addons/commit/7e5e0f51b29b4493265d33ede24d7d1a67175b01))

### 🎨 Style

- format repository files with prettier ([`91331581`](https://github.com/FaserF/hassio-addons/commit/9133158127d0eb25088334a34b1f22fb9ec834a7))

## 2.1.4 (2026-09-01)

### 🐛 Bug Fixes

- pass resolveDNSHost into fetch options for link-preview to suppress loopback warning ([`51f5055b`](https://github.com/FaserF/hassio-addons/commit/51f5055ba29d3d59a2cf9186ca46cc4df640eef4))
- ignore voice notes silently when no STT engine or API key is configured ([`0263bee5`](https://github.com/FaserF/hassio-addons/commit/0263bee5fa19506947d28a254e10e29daf79d901))
- pass startDate and endDate as Date objects for Baileys send_event endpoint ([`4b9bf440`](https://github.com/FaserF/hassio-addons/commit/4b9bf44037cabd6b8f77cc6050e167d2bbdf72f6))
- improve contact name resolution for LID-addressed chats in chat list #1007 ([`59d676fb`](https://github.com/FaserF/hassio-addons/commit/59d676fb34748752863bac80a538b00549ad60a1))
- skip HA Core supervisor polling when running in standalone container without SUPERVISOR_TOKEN ([`35be267f`](https://github.com/FaserF/hassio-addons/commit/35be267f1e770ce585ff4a513251d33b5fabe48e))

### 📦 Dependencies

- ⬆️ Update dependency globals to v17.12.0 (#1045) ([`540761a3`](https://github.com/FaserF/hassio-addons/commit/540761a3965697c98b5919d4d3fff853a50f15b4))
- ⬆️ Update dependency express-rate-limit to v8.7.0 ([`2d8596c6`](https://github.com/FaserF/hassio-addons/commit/2d8596c6bfa6804a9f37fd751e600c2434abc6dd))

## 2.1.3 (2026-08-28)

### ✨ Features

- fix translation mode detection, duplicate caching, and skip spam guard on translation replies ([`dec2b1f4`](https://github.com/FaserF/hassio-addons/commit/dec2b1f49c5d7ed23e1e6a9a079acd5613e61d0a))
- log and record error when AegisBot translation fails before falling back ([`d7ae18d1`](https://github.com/FaserF/hassio-addons/commit/d7ae18d1ab45b44c4441d6031c5ec3e3a70d7f11))
- add resilient multi-endpoint failover for Google Translate ([`223a7d8a`](https://github.com/FaserF/hassio-addons/commit/223a7d8ab8d7c1a40ba46665ea4fbc5ffe3ca776))

### 🐛 Bug Fixes

- include connected flag and dynamic my_number in /stats ([`42cee3b7`](https://github.com/FaserF/hassio-addons/commit/42cee3b71fc91a2cb1dd743b9f61b15e6a321171))
- provide valid lastMessages range for Baileys 7 clear, delete, archive and unarchive mutations ([`b1d605dc`](https://github.com/FaserF/hassio-addons/commit/b1d605dc3c0ca4a1a99f6b3e56d60f00ded9a977))
- migrate user bundles from s6-rc.d to user-bundles.d to fix deprecation warning ([`73156ded`](https://github.com/FaserF/hassio-addons/commit/73156ded6152ca7cab2e34950ec95461dd4fb4dd))
- eliminate duplicate alert blocks and standardize README notice cleaning ([`fdf7b787`](https://github.com/FaserF/hassio-addons/commit/fdf7b787f1450d3e372795a968a68b6b721181a4))
- send X-API-Key alongside Authorization header to AegisBot ([`b1e3287c`](https://github.com/FaserF/hassio-addons/commit/b1e3287cdf330cb3b5d0e4683414372261488c5d))
- declare cleanUrl in outer scope and handle async errors in syncWhatsAppToTelegram ([`2e89074f`](https://github.com/FaserF/hassio-addons/commit/2e89074f4b2d2c8f53cdfdd93767f1a7feae7f1a))
- correctly extract detected source language from MyMemory API ([`cb3be623`](https://github.com/FaserF/hassio-addons/commit/cb3be62316f503b888b4570b0b6b653f56332c83))
- dynamically populate all commands in alias target dropdown from registry ([`32114207`](https://github.com/FaserF/hassio-addons/commit/32114207230ed18eb4ae202d2a6d1b9822f31f97))
- resolve element ID mismatch in addBlacklistWord handler ([`f8e17b0e`](https://github.com/FaserF/hassio-addons/commit/f8e17b0e9c23eb65e060507b10a00332db51064e))
- prevent 1:1 outgoing messages from tracking as received in gateway queue ([`1663f9af`](https://github.com/FaserF/hassio-addons/commit/1663f9af088c56337e600cf111b190da1ceb15ca))
- resolve LID-addressed 1:1 chats and guard pushName collection (#1007) ([`7e87ede0`](https://github.com/FaserF/hassio-addons/commit/7e87ede0ef2c93257579ec1b1331a2a12332d41c))
- fix lowercase link to services.html ([`82c3a503`](https://github.com/FaserF/hassio-addons/commit/82c3a503d6ee39e4ebdae6295b5fcf0a4a5014cd))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.3](https://github.com/hassio-addons/addon-base/releases/tag/21.0.3) ([`00265df2`](https://github.com/FaserF/hassio-addons/commit/00265df231b32c916e0470852ef907b2d942b8d4))
- ⬆️ Update dependency eslint to v10.9.1 (#1014) ([`c08b8702`](https://github.com/FaserF/hassio-addons/commit/c08b87021c762eaefeae5f6b86b2bec755268141))

### 🎨 Style

- remove all hardcoded command lists and use centralized async getBuiltinCommands ([`7b5740b3`](https://github.com/FaserF/hassio-addons/commit/7b5740b30332f1405cf985b42c335ea974285b63))
- unify offline catchup with central missed_messages recovery and remove redundant UI setting ([`a92e243a`](https://github.com/FaserF/hassio-addons/commit/a92e243a07246b87098f041f86fc4fe898156d4c))
- redesign moderation filter panel with clean card layout and accordion attachments ([`d669745c`](https://github.com/FaserF/hassio-addons/commit/d669745cd22826daf643a29875dbc76c9c7723d8))

## 2.1.2 (2026-08-22)

### 🐛 Bug Fixes

- reset to 2.1.1 baseline and fix bump_version previous commit lookup ([`03ba1591`](https://github.com/FaserF/hassio-addons/commit/03ba1591e4f3baaf2ff546e75b3e53b5b141b255))

## 2.1.1 (2026-08-19)

### ✨ Features

- reset auto responder start time to now and end time to unlimited when enabled via HA integration ([`76a303074`](https://github.com/FaserF/hassio-addons/commit/76a3030740160b00d2f871e8dd565c0b73aabd46))
- add missed messages card to main dashboard view ([`87599a380`](https://github.com/FaserF/hassio-addons/commit/87599a38081566342a2f6ea8dd76d7b9fc51810c))
- add missed messages settings UI and fix TG edit translation mirror ([`2d0f31059`](https://github.com/FaserF/hassio-addons/commit/2d0f31059f223ee5ba151996c728ac5be23e6031))
- translation map persistence, missed messages feature ([`bb2b09d21`](https://github.com/FaserF/hassio-addons/commit/bb2b09d21e94d3af362600181acfbafd48a8f2d0))
- allow self-message evaluation, add localized telegram bridge diagnostics and anti-spam bypass ([`9dbe6bb84`](https://github.com/FaserF/hassio-addons/commit/9dbe6bb84076df6df08e34ba44546f125ccc19e3))
- add clear all-time scope tags and layout separation to stats ([`217a5baaa`](https://github.com/FaserF/hassio-addons/commit/217a5baaaf15bf8bbaefc17a94fb437ff82dd7a1))
- persist stats and recent queues across restarts with tooltips ([`59ad0f87f`](https://github.com/FaserF/hassio-addons/commit/59ad0f87fb5c3c9915bc054bd180b2c81844ff0d))
- implement complete PWA support with Service Worker, responsive icons, and install prompts ([`fc0e41f54`](https://github.com/FaserF/hassio-addons/commit/fc0e41f5448d97408e32de6c034a2677eeed3ddb))
- add auto responder placeholder guide, live preview, and localized datetime resolution ([`f9e8cae0e`](https://github.com/FaserF/hassio-addons/commit/f9e8cae0e99eafb394e08b75b269c051fc19e350))
- add Google Antigravity Usage monitor addon ([`81495c890`](https://github.com/FaserF/hassio-addons/commit/81495c890a4d15605f44d0ac5c30ff2b85db4dd0))
- add auto responder feature ([`4f7f2f64f`](https://github.com/FaserF/hassio-addons/commit/4f7f2f64faa52689a0f6525002c59fa087cd254a))
- add reaction emoji, sticker/GIF replies, file attachments and poll creator in WhatsApp Addon and AegisBot Auto-Responder UI ([`e3af31a3a`](https://github.com/FaserF/hassio-addons/commit/e3af31a3a403aa6b980594ea916cc114e1fa61a1))
- add sticker and gif endpoints with gifPlayback support in messaging API ([`b65f38e9f`](https://github.com/FaserF/hassio-addons/commit/b65f38e9fd604fefe7248197b6acc33c8c181340))
- add safe alias for save and allow direct note retrieval via hashtag (#notename) ([`bae8eb2fc`](https://github.com/FaserF/hassio-addons/commit/bae8eb2fc18c2f2e519c6213f0c8da29b37bfa6b))
- localize bridge poll leader, vote updates, media placeholders, and system messages ([`2d1f3371f`](https://github.com/FaserF/hassio-addons/commit/2d1f3371fc13eba9f3e041c8ee9ebb7804f52fd7))

### 🐛 Bug Fixes

- use informal Du-form for missed_messages German notification strings ([`79f8f750d`](https://github.com/FaserF/hassio-addons/commit/79f8f750d3ad862bf628696e39980f1839e7cfbd))
- ensure auto-translation edit sync triggers across all enabled translation modes ([`63bca203b`](https://github.com/FaserF/hassio-addons/commit/63bca203b7ffd068b7506bc72cbc15abc91b29ba))
- delete corresponding WhatsApp message, auto-translation and mappings when revoked from Telegram ([`0281f1a54`](https://github.com/FaserF/hassio-addons/commit/0281f1a544d44f6e36ebf1bb6746938a7a344a02))
- suppress poll vote auto-translations, use native poll in diagnostic, and mirror WA edits to TG ([`4f863bf43`](https://github.com/FaserF/hassio-addons/commit/4f863bf43e09eb619ed985f94ee387ac04e79fbb))
- resolve auto-translation loops and strengthen command self-message handling with i18n support ([`2eebc13a1`](https://github.com/FaserF/hassio-addons/commit/2eebc13a1a6a80b3a33d6729da539aa302619d48))
- resolve CodeQL SSRF alerts in moderation test-aegisbot route ([`941b646c5`](https://github.com/FaserF/hassio-addons/commit/941b646c5d29fed9c6c651f615cdf43574742f40))
- resolve CodeQL SSRF alerts and prevent auto-responder loops during diagnostics ([`29bd5c1fb`](https://github.com/FaserF/hassio-addons/commit/29bd5c1fbbef843dafeeacff6a51ab5c0a844c82))
- ensure translated edits update reliably on WhatsApp and Telegram ([`db2f0579f`](https://github.com/FaserF/hassio-addons/commit/db2f0579fc941ee1f592173b21cd0904abfc5da9))
- route diagnostics to source chat and limit mod report to groups ([`9457282f2`](https://github.com/FaserF/hassio-addons/commit/9457282f29fb4da1b468c01d38d0ddc32dc8d650))
- reset expired end_time on activation and streamline compact UI ([`e761b09bd`](https://github.com/FaserF/hassio-addons/commit/e761b09bd14d418453f990fe79999b61c46ac2c9))
- fixes & improvements ([`5804026d2`](https://github.com/FaserF/hassio-addons/commit/5804026d20fbdd0ad0989b2d1db0e8a17d76d84d))
- convert pseudo-PNG jpeg images to genuine PNG format and improve autofix ([`9803f56c2`](https://github.com/FaserF/hassio-addons/commit/9803f56c2606138cf0e41de1c02368cf2b32566c))
- sync WhatsApp message edits to auto-translations and Telegram bridge ([`b71fb70d7`](https://github.com/FaserF/hassio-addons/commit/b71fb70d7bb1dc6dd288f0df5fee0e332bed193f))
- support message_id/new_content in edit_message and implement sendPoll on TelegramBotClient ([`8d55fdb6f`](https://github.com/FaserF/hassio-addons/commit/8d55fdb6fd95e18a44489ea4d3cd1f61cbf33b2b))
- resolve CodeQL SSRF, loop bound injection and regex sanitization alerts ([`67c20e0e3`](https://github.com/FaserF/hassio-addons/commit/67c20e0e31cb055dd5ac960660da020a6c704f2b))

### 📦 Dependencies

- Update autoresponder.js ([`4026a4818`](https://github.com/FaserF/hassio-addons/commit/4026a481807a284f73da2060d0b53b5b77c51cb3))
- ⬆️ Update Add-on base images ([`cff617636`](https://github.com/FaserF/hassio-addons/commit/cff61763699487bc020cab1735cafd22ebd6f0cf))
- ⬆️ Update dependency uvicorn to v0.52.4 ([`650cd95f2`](https://github.com/FaserF/hassio-addons/commit/650cd95f28daf01ea5cf29c61add4f1fab763764))
- update icons and convert logos to official landscape banners ([`e6d061bd8`](https://github.com/FaserF/hassio-addons/commit/e6d061bd8292ae6ca473fa21a2e55d5e5f4e70ea))
- small dependency fix ([`67c45f4be`](https://github.com/FaserF/hassio-addons/commit/67c45f4bee3119ca50b1f7e85bf4b5e5338fabc3))

### 🚀 Other

- small ha-app-diag fix ([`043bf1ca1`](https://github.com/FaserF/hassio-addons/commit/043bf1ca1313557b47e607c6d4868cf3ecab212c))
- STT improvements & fixes ([`4fb419c6a`](https://github.com/FaserF/hassio-addons/commit/4fb419c6a57bf0fb877a240a043ff26fe980c2f5))
- STT API Key fallback from HA config #982 ([`88e1f5e5e`](https://github.com/FaserF/hassio-addons/commit/88e1f5e5edba8c03df92b6e1147c1cab9c6be0f7))
- fix missing closing bracket ([`b613d6a7f`](https://github.com/FaserF/hassio-addons/commit/b613d6a7f191390593292c2c0cf6f40ea027fe1c))
- small fix ([`f13654481`](https://github.com/FaserF/hassio-addons/commit/f13654481c0f0ceb4cd8aab6993cf6eb0f4f13bb))
- small fixes ([`dfa67c70e`](https://github.com/FaserF/hassio-addons/commit/dfa67c70e23664d0d3f8486cad46a048e7f3d5ae))
- CodeQL security fixes ([`4f140cd86`](https://github.com/FaserF/hassio-addons/commit/4f140cd86a667e0f28da5730567e8b2ff81b7f79))
- small fixes ([`ca5cd05a8`](https://github.com/FaserF/hassio-addons/commit/ca5cd05a8d3711abdad950d355c22d595629a3dd))

## 2.1.0 (2026-08-16)

### ✨ Features

- filter bot commands on inbound and ensure strict i18n localization ([`e60573bd`](https://github.com/FaserF/hassio-addons/commit/e60573bd29a796791465ca91bc28362477d95654))
- implement configurable offline message catchup window for WA and Telegram bridges ([`78e16a81`](https://github.com/FaserF/hassio-addons/commit/78e16a81c8f1e26f932591b2cd6562806482933a))
- add message ID deduplication to prevent repeated WA to Telegram forwards ([`23711b38`](https://github.com/FaserF/hassio-addons/commit/23711b38579199795c7cb93dc3d7932deea0eed2))
- prevent duplicate auto-translation spam for identical messages in groups ([`30dc0019`](https://github.com/FaserF/hassio-addons/commit/30dc00199fa6f4c1fa8fc3913a2ce4a1463c9916))
- localize all bot replies, commands, and add comprehensive CI parity checks ([`609909e8`](https://github.com/FaserF/hassio-addons/commit/609909e848de76c8895055a8759d912bf10bcca7))
- send server and addon version in /about command for WhatsApp and AegisBot ([`c60f954e`](https://github.com/FaserF/hassio-addons/commit/c60f954ed28a0113750d3b1c6ca19b372a5ac9b9))
- fix WA edit sync, pin mirroring, and unpinall handling; add bidirectional translation toggles ([`867bc17d`](https://github.com/FaserF/hassio-addons/commit/867bc17d40033905362a21c683ad1557e4b24bba))
- configure specific startup phases and integration discovery for relevant addons ([`2f939fbd`](https://github.com/FaserF/hassio-addons/commit/2f939fbd8771f1d02798081dff4759e5c67fcc88))
- fix pin TG->WA participant key, edit fallback text and translation update resolution ([`bf79e6ac`](https://github.com/FaserF/hassio-addons/commit/bf79e6acdf2d0b5f2d7172e8ee5d5f21c5d15827))
- add live STT and translation diagnostics and error status chips ([`e63566f7`](https://github.com/FaserF/hassio-addons/commit/e63566f7127c4d767665d75c343967fb60841761))
- handle deep Baileys edit protocol nodes and translation updates ([`5e0b6832`](https://github.com/FaserF/hassio-addons/commit/5e0b68325a0069e4da0e77106bfff44e8c6a8129))
- resolve bridge mutation sync, translation triggers, unpinall and STT issues ([`da1a7c6c`](https://github.com/FaserF/hassio-addons/commit/da1a7c6c37397e454a974de6008bbeb2ee35409d))
- fix TG pin suppression, translator loop, clean edit fallback and add resilient STT keys ([`e2bb21ae`](https://github.com/FaserF/hassio-addons/commit/e2bb21aeb7056de636df5aa2dd120037074adf06))
- add Wit.ai free public speech recognition fallback engine ([`b4a98356`](https://github.com/FaserF/hassio-addons/commit/b4a9835699eec90a7281a3057c5479c2ef80f09f))
- finalize translation edit sync, telegram edit headers, and pin mirroring ([`cc2af023`](https://github.com/FaserF/hassio-addons/commit/cc2af0233c145c61edea3bc27564c1fbab87b620))

### 🐛 Bug Fixes

- CI Workflow fixes ([`f4f8cbaa`](https://github.com/FaserF/hassio-addons/commit/f4f8cbaafb89befbb946712ea4a678401d1e7e06))
- CI linter fixes ([`9ca6bd76`](https://github.com/FaserF/hassio-addons/commit/9ca6bd762a6407dc2edd20c327df5d6fc212e6a2))
- ensure active Telegram bot client resolves dynamically for edit synchronization ([`d7f36010`](https://github.com/FaserF/hassio-addons/commit/d7f360102841018f8dffae4304b3312eb18e772f))
- fallback to mapped waJid and robustify target group matching for WA edit sync ([`8623576b`](https://github.com/FaserF/hassio-addons/commit/8623576be7d06c493e3d4af37c562508085c5bc7))
- support unpinall and unpin bidirectional bridging between Telegram and WhatsApp ([`5dc33a3f`](https://github.com/FaserF/hassio-addons/commit/5dc33a3f378b4a6bdc8cab03b56650afafc4be66))
- correctly distinguish message origins to ensure edits sync and update across WA and TG ([`e6a4475b`](https://github.com/FaserF/hassio-addons/commit/e6a4475b65660ed46d7470e649c578ab3a46d05d))
- restore bi-directional reaction synchronization between WhatsApp and Telegram ([`33f0997a`](https://github.com/FaserF/hassio-addons/commit/33f0997ab6ee261795440bede17f2cb65825b37b))
- prevent edit echo loop when message originated from Telegram ([`43fcdf80`](https://github.com/FaserF/hassio-addons/commit/43fcdf80c2403eed86219236d93de3f3b4540ef8))
- localize pinned command detail cards using group language and registry description ([`77dfadf1`](https://github.com/FaserF/hassio-addons/commit/77dfadf188ec995c3348442452429eac29f03d3f))
- ensure robust native edit execution and store synchronization for WhatsApp edits ([`75c485f8`](https://github.com/FaserF/hassio-addons/commit/75c485f8f02130e0258b6844e79a7e689a0c4f99))
- support space after prefix and improve command detection in multi-line messages ([`1962f968`](https://github.com/FaserF/hassio-addons/commit/1962f968ae34c2d69d88dbd1eba9ad96fcc865ab))
- improve bidirectional pin fallback, unpinall messages, and edit sync ([`3ce5b9f4`](https://github.com/FaserF/hassio-addons/commit/3ce5b9f45c688ed7e663927a14b1948cd6ac84a6))
- persist pinned message tracking to disk; fix !unpinall across bot restarts ([`abb06ce6`](https://github.com/FaserF/hassio-addons/commit/abb06ce6e648960f0acc1c5ceb74ad34d598aee7))
- small fixes ([`529ae299`](https://github.com/FaserF/hassio-addons/commit/529ae2990dd4276be9cc6ec4fc63747187849f58))
- general fixes & improvements ([`3c7b5e70`](https://github.com/FaserF/hassio-addons/commit/3c7b5e70d28f4a8c136c855097e79a62f5f6bf92))

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.52.3 (#974) ([`d372d687`](https://github.com/FaserF/hassio-addons/commit/d372d687d92aae6b52e9e26ded6178d5b69ec453))
- ⬆️ Update dependency uvicorn to v0.52.2 (#972) ([`1699c2a5`](https://github.com/FaserF/hassio-addons/commit/1699c2a5e13ef5fb5bc7b971ac61ebf88cb6f69e))
- ⬆️ Update dependency globals to v17.11.0 (#971) ([`2dface99`](https://github.com/FaserF/hassio-addons/commit/2dface997d5b7c0c80e8e5f746d17ee628f1e6af))
- ⬆️ Update dependency globals to v17.10.0 (#970) ([`f31e9c6b`](https://github.com/FaserF/hassio-addons/commit/f31e9c6b295f1093a4bd2b81483632a35cb988e6))

### 🎨 Style

- move URL & File Security Scanner to Anti-Spam & Security panel ([`c060f7b0`](https://github.com/FaserF/hassio-addons/commit/c060f7b00f145d6c234110850936abbe42548a17))

### ♻️ Refactor

- modularize monolithic listener, engine, and commands modules into subfiles ([`a47b2348`](https://github.com/FaserF/hassio-addons/commit/a47b23489862e37e7624577fa0b8a22a379ee11e))

### 🔒 Security

- security: redact raw malicious URLs/filenames from Security Shield warning messages ([`ade96603`](https://github.com/FaserF/hassio-addons/commit/ade966039b2598e67454d06150f65b21032bfa5e))

### 🚀 Other

- code optimization ([`d3820493`](https://github.com/FaserF/hassio-addons/commit/d3820493782ebd59c1380a5bc079ae16a309efa3))
- small fix ([`fbf11168`](https://github.com/FaserF/hassio-addons/commit/fbf111681f949629e1690ff83e2c6a71b7a5d385))

## 2.0.0 (2026-08-10)

### ✨ Features

- push config_updated event to notify HA when Web UI toggles moderation or telegram bridge ([`82617c61`](https://github.com/FaserF/hassio-addons/commit/82617c61649c2614be64c24c6b8a06a7c7a866ea))
- prevent i18n applyTranslations from overwriting live autotest log stream ([`ec32f710`](https://github.com/FaserF/hassio-addons/commit/ec32f710a0dae9206c9979686be04dfcaf3607b1))
- add prepare_update endpoint and updating.flag check to report updating status during addon updates ([`120bf67f`](https://github.com/FaserF/hassio-addons/commit/120bf67fdbd9b602d44fcf41dd42ee663fd393e8))
- add X-Accel-Buffering no and flush headers/chunks for real-time live log streaming ([`68699805`](https://github.com/FaserF/hassio-addons/commit/686998052d694f43d96e06a8ec25a238e931d9fa))
- set health status shutting_down and session stats flag on SIGTERM/shutdown ([`cb04bbce`](https://github.com/FaserF/hassio-addons/commit/cb04bbcebad0320640f15e3ffc7be51895f1970a))
- apply i18n DOM translation on tab switch, hide empty chat thread on mobile, and apply WhatsApp Gateway design to select menus ([`62a4240a`](https://github.com/FaserF/hassio-addons/commit/62a4240a20225962afa89f8554fb936cf5039ccb))
- bidirectional message edit sync between WhatsApp and Telegram ([`74dfb244`](https://github.com/FaserF/hassio-addons/commit/74dfb2445dd3344172a96ed51e9645493f9dcac2))
- mirror WhatsApp message revokes and deletions to Telegram bridge ([`9c568ad8`](https://github.com/FaserF/hassio-addons/commit/9c568ad8e5991165606497385e34faf3c3df4f84))
- add group member target dropdown picker to Autonomous Auto-Test Engine UI ([`8a418607`](https://github.com/FaserF/hassio-addons/commit/8a418607f9472e0d606b026d019f2ec4d1e1b838))
- add group member target picker, kick/add test actions, and state reversion to Test Suite modal ([`eeef0903`](https://github.com/FaserF/hassio-addons/commit/eeef09038d1e49d9ddedb9694dacf94fab05866f))
- declare currentModSubTab and add gap spacing to Telegram mappings section header ([`6747e3ea`](https://github.com/FaserF/hassio-addons/commit/6747e3ea08aee143a810b6de6b3f7f3649576f29))
- protect fetch interceptor against monkey-patch loops and add re-entrancy guards to polling routines ([`eb24303f`](https://github.com/FaserF/hassio-addons/commit/eb24303fc7e3d7f8d6ee39973d4a32c437ef3b18))
- persist active subtab in moderation URL hash across page reloads ([`86f6e5aa`](https://github.com/FaserF/hassio-addons/commit/86f6e5aa7be7b75c0370c1807068c07aa4bb4328))
- enable option tag i18n translation and add fallback for moderation.select_group ([`faa01c61`](https://github.com/FaserF/hassio-addons/commit/faa01c61c3b6e7a7556ca1f6bd8a9871f3b56f0d))
- add F5 page reload state persistence and responsive mobile text overflow layout ([`d91e6c7d`](https://github.com/FaserF/hassio-addons/commit/d91e6c7de17f9f337b5d32f0e0ac05c43093165d))

### 🐛 Bug Fixes

- use unescaped mapping name in summaryText and decode HTML entities in stripHtmlTags ([`9504ad26`](https://github.com/FaserF/hassio-addons/commit/9504ad26856b783a29e22237d126adbd2d01c726))
- ESLint CI linter issues ([`38ea420f`](https://github.com/FaserF/hassio-addons/commit/38ea420f1db3927f24df558cb5d4f0f8924eb055))
- handle incoming delete notices from bridge and revoke target message on WhatsApp ([`49f2a2fa`](https://github.com/FaserF/hassio-addons/commit/49f2a2fad6889f63c85009ae226d01f818ec5029))
- correct property check from sync_deletes to sync_deletions in syncWhatsAppDeleteToTelegram ([`c51138f4`](https://github.com/FaserF/hassio-addons/commit/c51138f493ccd738ed59438a310fdf80b0a583fc))
- track self-sent messages as received in 1:1 self chats and filter address book contacts from GET /chats active chat count (#966) ([`d66e744c`](https://github.com/FaserF/hassio-addons/commit/d66e744c25e3e30cfeb8658142f93d2ab610e52a))
- resolve CodeQL alert #76 (Resource exhaustion in autotest delay) ([`298decac`](https://github.com/FaserF/hassio-addons/commit/298decac708d6949a5848c6b65e151ced3cbe5d3))
- restore generateMessageID import in messaging.js ([`5684165a`](https://github.com/FaserF/hassio-addons/commit/5684165aba4fa11dda73738d9bca0d5cbcf18a99))
- resolve CodeQL alerts #72, #74, and #75 ([`42b18a1b`](https://github.com/FaserF/hassio-addons/commit/42b18a1b3e1324bc74d1f4fc254352e638215aab))
- fix destructuring of target_user and selected_subtests to resolve HTTP 500 error ([`0568cfe1`](https://github.com/FaserF/hassio-addons/commit/0568cfe11a9991cc8a8cc8e86a8599e582c27310))
- dynamically fallback to first real human group participant if no target_user specified ([`508c395c`](https://github.com/FaserF/hassio-addons/commit/508c395cdb968a7b555766dd6f097c54f9a35058))
- append target_user mention and args to user-targeting commands in autotest suite ([`d71a2d9d`](https://github.com/FaserF/hassio-addons/commit/d71a2d9d7432c6847c146489f7630d31b331ebd3))
- populate Autonomous Auto-Test member dropdown when selecting group or switching to AI subtab ([`459c6909`](https://github.com/FaserF/hassio-addons/commit/459c69095b98a819f91c14f2457331bc760e8e5a))
- redesign kick history, ban, and report list cards with modern typography and icons ([`5d7ad24c`](https://github.com/FaserF/hassio-addons/commit/5d7ad24c3ca21575f0fe1b6b2ec432e50d98f94e))
- clean up layout alignment, warning badge spacing, and subpanel controls ([`a619328f`](https://github.com/FaserF/hassio-addons/commit/a619328f34e368b2f9af49ff49b85c858441cd10))
- normalize URL hash comparison using decodeURIComponent and fix inline onclick escaping ([`4aacf964`](https://github.com/FaserF/hassio-addons/commit/4aacf9645a6f6c9316a83a17e56f49416ff9aa93))

### 📦 Dependencies

- ⬆️ Update dependency eslint to v10.8.1 (#962) ([`dd949edf`](https://github.com/FaserF/hassio-addons/commit/dd949edf0e437344ed938c60c4d991cb733fa0a2))
- Update engine.js ([`29178cd6`](https://github.com/FaserF/hassio-addons/commit/29178cd6003b8f5a1dc7a67cc11aec8b13fb9700))
- logging(moderation): log group participant join and leave update events ([`9eafb0c4`](https://github.com/FaserF/hassio-addons/commit/9eafb0c49e4f4a212e485934e234ba63d45dca53))
- ⬆️ Update dependency express-rate-limit to v8.6.2 (#956) ([`f94ec5e4`](https://github.com/FaserF/hassio-addons/commit/f94ec5e4a35feef9f13d3962a61654daf01fc96b))

### 🔧 Configuration

- expand CI route validation to 54 HA endpoints including groups ([`4335ec07`](https://github.com/FaserF/hassio-addons/commit/4335ec07e7a57dd288e546f3afd3b4ff9cd1c335))

### 📝 Documentation

- document moderation engine, 37 group commands reference, and AI capabilities ([`d1e65e02`](https://github.com/FaserF/hassio-addons/commit/d1e65e02ac347a9118c591d0e428c80b79955f89))

### 🎨 Style

- improved checkbox UI ([`6676a493`](https://github.com/FaserF/hassio-addons/commit/6676a493d776c1418f3d1e4d8f95acb95772319c))
- enforce strict display none on sidebar logo elements when collapsed ([`fbaddc56`](https://github.com/FaserF/hassio-addons/commit/fbaddc56da0063b8174bab551639ae11066795c3))
- convert unsaved changes prompt and confirm dialogs to custom WA Gateway modal style ([`601b0c90`](https://github.com/FaserF/hassio-addons/commit/601b0c90332720170c1242f0822c3803e7b092b7))
- small css fix ([`cbf3f8ed`](https://github.com/FaserF/hassio-addons/commit/cbf3f8ededb642547c7dcbf3dfaf508afc2f2b26))
- replace browser alert popups with native WhatsApp Gateway toast notifications ([`331899d2`](https://github.com/FaserF/hassio-addons/commit/331899d27e61803a8ac83d15b4155777b5e94926))
- split dashboard.js monolith into 8 clean, modular sub-files in app/src/routes/ui/dashboard/ ([`5af38dd1`](https://github.com/FaserF/hassio-addons/commit/5af38dd18f7edb2af23f6401e4ed28e5dcaeb39c))
- modularize run script and ui views ([`d32fac93`](https://github.com/FaserF/hassio-addons/commit/d32fac936d34e3b03bdafaff868dc8df19699ab3))

### 🚀 Other

- small fix ([`61ac2789`](https://github.com/FaserF/hassio-addons/commit/61ac2789fd8b3e7a0172e0e95cbeb20c8f37f01e))
- small fix ([`08e2a15b`](https://github.com/FaserF/hassio-addons/commit/08e2a15b751aa17ac45b164d705f911bc6c79d7c))
- small fix ([`5a9aa318`](https://github.com/FaserF/hassio-addons/commit/5a9aa3189d112233ff76ea494c0d0a2cc93318ef))
- small fix ([`12726e07`](https://github.com/FaserF/hassio-addons/commit/12726e07a7b3c1d6778bfb425cb74462964d7782))
- small scrolling fix ([`d567a73e`](https://github.com/FaserF/hassio-addons/commit/d567a73e126dc3f3b42cdeef0d32b20d16a62ef7))
- small style fix ([`8fba5e87`](https://github.com/FaserF/hassio-addons/commit/8fba5e879eb984b65fd314c616a753d32908caeb))
- perf(moderation): unref background timers to prevent blocking event loop and speed up tests ([`87014e84`](https://github.com/FaserF/hassio-addons/commit/87014e84d5757558a4cb1745fd021cfa722b2e48))
- perf(test): consolidate unit tests into single-process unified runner ([`56ae3cae`](https://github.com/FaserF/hassio-addons/commit/56ae3cae0f41191d97ff080be363fccb6cf7715a))
- decouple global master switch from group toggles and set global_enabled true by default ([`92e36c8f`](https://github.com/FaserF/hassio-addons/commit/92e36c8ff7545b4850971b586f3584d1f6bb7d70))
- document group moderation and defender engine in addon docs ([`cf1120e0`](https://github.com/FaserF/hassio-addons/commit/cf1120e06aed2d33996a134ca6a7eec95cca45b8))

### 📌 Release Note

- Read the full announcement here: <https://github.com/FaserF/ha-whatsapp/discussions/85>

## 1.8.2 (2026-08-04)

### 🐛 Bug Fixes

- resolve self-sent messages via LID, PN, stats, and contactCache (FaserF/ha-whatsapp#80) ([`7d42a5a8`](https://github.com/FaserF/hassio-addons/commit/7d42a5a86b05705d2970325d5cd866a21a9fa4bf))
- support question and name parameters in send_poll (FaserF/ha-whatsapp#81) ([`015e0367`](https://github.com/FaserF/hassio-addons/commit/015e03679ae92e0b0d0b97d3a05b92693c33d7fb))
- persist contact cache to disk and improve check_number matching (#902) ([`72720e78`](https://github.com/FaserF/hassio-addons/commit/72720e7805b5e35585a32db2f8aac622012a0860))

### 📦 Dependencies

- build(deps): bump ip-address from 10.2.0 to 10.4.0 in /whatsapp/app in the npm_and_yarn group across 1 directory (#952) ([`bc7cc6e8`](https://github.com/FaserF/hassio-addons/commit/bc7cc6e86b9f12bc384b47d69ae4d67f92d0ba4f))
- ⬆️ Update dependency globals to v17.9.0 (#951) ([`7200762a`](https://github.com/FaserF/hassio-addons/commit/7200762a13546bfeafbb782dc52c3c3b4ce0e231))
- ⬆️ Update dependency uvicorn to v0.52.1 (#948) ([`e916a6dc`](https://github.com/FaserF/hassio-addons/commit/e916a6dcb14183dbd0000865bf7dc4efe0122493))
- ⬆️ Update dependency link-preview-js to v5 (#945) ([`ace19c0d`](https://github.com/FaserF/hassio-addons/commit/ace19c0d6f6ddcc8d6687f29acbe20ae91c5fc17))
- ⬆️ Update dependency playwright to v1.62.0 (#944) ([`dd26eaa1`](https://github.com/FaserF/hassio-addons/commit/dd26eaa1c2d7ff30ba06b1881dabe324d6647a4e))

## 1.8.1 (2026-07-31)

### ✨ Features

- add translations (DE+EN) for sync_full_history, auto_install_integration, and github_token ([`fda5d0d4`](https://github.com/FaserF/hassio-addons/commit/fda5d0d4a7e4e1f532c1b13c0a91c0e997c682ae))
- add optional sync_full_history config option ([`90cd2ed7`](https://github.com/FaserF/hassio-addons/commit/90cd2ed7e90d5a5b731b44c7e8c0d8be452aceb7))
- add auto_install_integration toggle for whatsapp and dbf addons ([`e2a3dd03`](https://github.com/FaserF/hassio-addons/commit/e2a3dd038ffc29f4dc1707e218a11610ed82af39))

### 🐛 Bug Fixes

- CI hadolint linter fixes ([`44ea2cc0`](https://github.com/FaserF/hassio-addons/commit/44ea2cc0151b77d64b24e83eacfe2fff00be618d))
- fix check_contacts service #902 ([`57c5ef5d`](https://github.com/FaserF/hassio-addons/commit/57c5ef5db36c9533253219372b4f48afc95fe658))

### 📦 Dependencies

- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[21.0.1](https://github.com/hassio-addons/addon-base/releases/tag/21.0.1) [skip-tests] ([`094ebba0`](https://github.com/FaserF/hassio-addons/commit/094ebba0fdc857838145fd802b3f0fc04af829a1))

## 1.8.0 (2026-07-30)

### ✨ Features

- add 'Clean Inactive Sessions' button and API endpoint to purge stale sessions ([`f554854c`](https://github.com/FaserF/hassio-addons/commit/f554854c457e938aad8624a9ce07e37f3b5f0259))
- allow closing any modal by clicking outside the modal content (backdrop click) ([`fb9d4566`](https://github.com/FaserF/hassio-addons/commit/fb9d45665439e53ba89474b77fc446a88543aba4))
- replace browser alert with styled System Properties Overview Modal in frontend ([`bec7e5fe`](https://github.com/FaserF/hassio-addons/commit/bec7e5feceb951de9dff3e7329abcf895b57b002))
- enhance dependency update modal ([`6e5a607a`](https://github.com/FaserF/hassio-addons/commit/6e5a607ad0e1e3877316aeea67eb7ffec97d2f45))
- add version update notifications and release popups in frontend UI ([`e4825a30`](https://github.com/FaserF/hassio-addons/commit/e4825a308c80c25c8a8f8df36b854e363aa6f17e))
- add uiLimiter rate limiting to health, dashboard and debug endpoints ([`92dff890`](https://github.com/FaserF/hassio-addons/commit/92dff890d0b3794fb17916e48a5582373413b766))
- toggle frontend UI navbar ([`6900afd2`](https://github.com/FaserF/hassio-addons/commit/6900afd233585de92d6c451357b63e901b4d61d9))
- display WhatsApp profile status/about text in Connected Account dashboard card ([`ade50a92`](https://github.com/FaserF/hassio-addons/commit/ade50a92e55dbd56ef523fbc2e456e2692f7b7ee))
- add Contact and Group Info Drawer (description, participants list, profile info, creation date) ([`8d73280c`](https://github.com/FaserF/hassio-addons/commit/8d73280c4179025f16fa7e06afb5e131ae5c39d4))
- fetch and display contact/group profile pictures in chat list and chat header ([`01280fa8`](https://github.com/FaserF/hassio-addons/commit/01280fa8886d8d4221fbf2a99e6727a7d3cbcb9e))
- add Start New Chat (+) button and modal to open chats by phone number ([`a494e9b9`](https://github.com/FaserF/hassio-addons/commit/a494e9b9fb2af1f296c0fd107b456b29ffff2664))
- add React option to message context menu with emoji picker ([`5e4757ed`](https://github.com/FaserF/hassio-addons/commit/5e4757ed457f73adb7d7cce03407ccd959b83c65))
- WhatsApp Web feature parity - media, quotes, reactions, ACK ticks, emoji picker, file upload, message search, typing indicator, context menu ([`f79eb757`](https://github.com/FaserF/hassio-addons/commit/f79eb7577796553fcb84020e7a56bfda5f99d043))
- modern dark/light mode overhaul - WhatsApp-style chat bubbles, pill input bar, proper color tokens ([`bc7ada0f`](https://github.com/FaserF/hassio-addons/commit/bc7ada0fc64254ec45e31225b8cbf8f6555d2bff))
- show sender name in group chat message bubbles ([`043fcf19`](https://github.com/FaserF/hassio-addons/commit/043fcf193f1e1aa192354c5e7a996a6623f42687))

### 🐛 Bug Fixes

- resolve CodeQL security alerts #34-#40 for format string and rate limiting ([`d6edd34f`](https://github.com/FaserF/hassio-addons/commit/d6edd34f7cbd54335f1c95d814478e1eced3cb9d))
- handle unhandled rejection connection closures, add ENOENT session guards, and tune HTTP log levels ([`651363e0`](https://github.com/FaserF/hassio-addons/commit/651363e0a4d2cf2dd8372983d986686ddc436098))
- prevent duplicate admin notifications and destroy existing sockets to avoid stream conflict ([`6332113b`](https://github.com/FaserF/hassio-addons/commit/6332113b69c1f4a3e1b4923e69ac5b98fca095cf))
- resolve connectFn parameter error in signalInterest and /session/start ([`dce9b8ac`](https://github.com/FaserF/hassio-addons/commit/dce9b8aca3732c04ea2a7276a0d6dfa43e1bbf99))
- general code improvements & fixes ([`5b13577b`](https://github.com/FaserF/hassio-addons/commit/5b13577b044e5d3c41bfffbda824e156c662ab2f))
- handle fetch network errors explicitly in updateDashboard to update status badge text ([`27a3501e`](https://github.com/FaserF/hassio-addons/commit/27a3501e5bbb80276515a146e7417bd857d6990d))
- update /qr endpoint to check session.currentQR as fallback ([`2df8b0ea`](https://github.com/FaserF/hassio-addons/commit/2df8b0ea95728e4a67354261fecb517770c5cb3d))
- prevent double event triggering on sidebar toggle and make logo clickable ([`e5aa4c3b`](https://github.com/FaserF/hassio-addons/commit/e5aa4c3b814566787a589da14ab081ea0398129d))
- fix connectToWhatsApp parameter signature in /session/start route ([`fae1515c`](https://github.com/FaserF/hassio-addons/commit/fae1515c6ed668b7f6c6dd4ff4e764488891a961))
- add document delegation fallback listener for sidebar toggle ([`0bfbe659`](https://github.com/FaserF/hassio-addons/commit/0bfbe6593e11d2fd2e57de97767732edd38ddc89))
- hide disconnectReason label when currentQR is active ([`bb039711`](https://github.com/FaserF/hassio-addons/commit/bb03971152529476fd946fe9f40aa61f758e0b26))
- enforce explicit width style in toggleSidebar for guaranteed collapse rendering and add space below subtitle ([`00d3d75e`](https://github.com/FaserF/hassio-addons/commit/00d3d75e57e8c16353d984f7f65e7ac037e0559e))
- pass event explicitly to toggleSidebar in HTML template and set pointer-events none on icon ([`8a53a18f`](https://github.com/FaserF/hassio-addons/commit/8a53a18ffefed7d488f091bc0929f3510347972f))
- simplify toggleSidebar event delegation and add try-catch around localStorage ([`4a7f357f`](https://github.com/FaserF/hassio-addons/commit/4a7f357ffbe16d5616f78ca0ec55f8e948674871))
- make toggleSidebar event handler robust against click bubbling ([`6aba8b9e`](https://github.com/FaserF/hassio-addons/commit/6aba8b9e052e757c365ce0a329aaa0c5386e89f2))

### 📦 Dependencies

- ⬆️ Update dependency brace-expansion to v5.0.9 [skip-tests] (#938) [skip-tests] ([`fd1fe47e`](https://github.com/FaserF/hassio-addons/commit/fd1fe47e9503398bdecc7de6dd7d626fbfd0476e))
- ⬆️ Update dependency fastapi to v0.141.1 [skip-tests] (#934) [skip-tests] ([`b9c2188c`](https://github.com/FaserF/hassio-addons/commit/b9c2188caa481ff71f5158deeaf4d8246891f73a))
- ⬆️ Update dependency fastapi to v0.141.0 (#933) [skip-tests] ([`8d5710d3`](https://github.com/FaserF/hassio-addons/commit/8d5710d3ac30953181a7589f7819bcecdf40e7a8))
- ⬆️ Update dependency uvicorn to v0.52.0 ([`1918c934`](https://github.com/FaserF/hassio-addons/commit/1918c93429eef3262b396dd5258ed80c94373e1d))
- ⬆️ Update dependency protobufjs to v8.7.1 [skip-tests] ([`96481bf4`](https://github.com/FaserF/hassio-addons/commit/96481bf444d8d3b961700374c428b7d3d365d422))
- ⬆️ Update dependency @whiskeysockets/baileys to v7.0.0-rc14 [skip-tests] (#929) [skip-tests] ([`afe732e5`](https://github.com/FaserF/hassio-addons/commit/afe732e5cdffdc3bb5d7630045253738155fef53))
- ⬆️ Update dependency fastapi to v0.140.13 [skip-tests] (#928) ([`89321130`](https://github.com/FaserF/hassio-addons/commit/8932113003a2089bbd8d4e04f7828b6863f2152b))
- ⬆️ Update dependency bonjour-service to v1.4.4 [skip-tests] (#927) [skip-tests] ([`ef805057`](https://github.com/FaserF/hassio-addons/commit/ef805057766c05f85f46bec7e75546732aadc1fe))
- ⬆️ Update dependency fastapi to v0.140.9 [skip-tests] (#926) [skip-tests] ([`d3dc2ee5`](https://github.com/FaserF/hassio-addons/commit/d3dc2ee59012957557a8115da60f36a42971744f))

### 🎨 Style

- fix Maintenance card button layout to auto-fit grid and prevent text overflow ([`51c43496`](https://github.com/FaserF/hassio-addons/commit/51c43496e4e3c9ba9a76d39f3eb25f4870aa94d3))
- fix UI script loading, tab switching, and HTTP logging ([`7f68ce7b`](https://github.com/FaserF/hassio-addons/commit/7f68ce7bf191699c8ec1701b801d3c669d553f62))
- enforce explicit inline flexbox styles on header elements to guarantee layout alignment regardless of CSS caching ([`c374bd03`](https://github.com/FaserF/hassio-addons/commit/c374bd030e8f65299d830dc87bc384cfd46154ab))
- mobile responsive overhaul - fullscreen mobile chat thread, auto-hide headers on active chat, 100% viewport height usage ([`d055c052`](https://github.com/FaserF/hassio-addons/commit/d055c052682475327626026a780ef916b5c22705))
- split ui.js (124KB) into modular routes/ui/ directory with static assets ([`7d97904f`](https://github.com/FaserF/hassio-addons/commit/7d97904f14bf6dbe7704becb581761220eca3f42))

### ♻️ Refactor

- small improvements ([`e5442638`](https://github.com/FaserF/hassio-addons/commit/e5442638c9044405e84b461314486576170c1022))
- split events.js into modular events/ directory ([`d49de643`](https://github.com/FaserF/hassio-addons/commit/d49de643a05314154a085e94e9281c7252bee0ed))
- split api.js into modular routes/api/ directory ([`45b47a7c`](https://github.com/FaserF/hassio-addons/commit/45b47a7c5b6f3977a0bdfa751fcd0446213451b1))
- split events.js into modular whatsapp/events/ directory ([`738fcd2a`](https://github.com/FaserF/hassio-addons/commit/738fcd2a88b660d651a11f2253c6d758673a4de8))

### 🚀 Other

- small fix ([`f6f3a4e6`](https://github.com/FaserF/hassio-addons/commit/f6f3a4e64511c42c51256707f397b3e19c0a4bcf))
- small connection typo fix ([`28e4f30d`](https://github.com/FaserF/hassio-addons/commit/28e4f30dbcd4fa6559a3658c7964a3eec082493e))
- fix addon connection ([`d2a81980`](https://github.com/FaserF/hassio-addons/commit/d2a81980e2ff10d884958e22bdeb43320b075baf))

## 1.7.5 (2026-07-28)

### ✨ Features

- parse incoming eventMessages as event eventType (FaserF/ha-whatsapp#68) ([`5377f951`](https://github.com/FaserF/hassio-addons/commit/5377f9512005c5dc38f39629fca8cda00256bb63))
- case-insensitive env vars & document standalone docker options (#904) ([`d008638f`](https://github.com/FaserF/hassio-addons/commit/d008638fa3d6049fa1eee1587f05b85b60675037))

### 🐛 Bug Fixes

- improve contact matching in check_number and fix event sending (FaserF/ha-whatsapp#76, #902, #903) ([`0632583b`](https://github.com/FaserF/hassio-addons/commit/0632583bdc354c65bc3342a28fee00d0213a3de0))

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.140.7 [skip-tests] (#922) [skip-tests] ([`b3b870ef`](https://github.com/FaserF/hassio-addons/commit/b3b870efe20a0a2a25979d5007533182b44173ab))
- ⬆️ Update dependency fastapi to v0.140.2 [skip-tests] (#921) [skip-tests] ([`27dd1aa0`](https://github.com/FaserF/hassio-addons/commit/27dd1aa0d49954c27855f1cbac465e4dee067a74))
- ⬆️ Update dependency express-rate-limit to v8.6.1 [skip-tests] (#919) [skip-tests] ([`2f592901`](https://github.com/FaserF/hassio-addons/commit/2f59290185e1ea2350681fd4a16d5713cb2b5b79))
- ⬆️ Update dependency globals to v17.8.0 (#918) [skip-tests] ([`05ebad60`](https://github.com/FaserF/hassio-addons/commit/05ebad60900d92f616ec77a868533677a521f18b))
- ⬆️ Update dependency fastapi to v0.140.0 (#910) [skip-tests] ([`52b4be23`](https://github.com/FaserF/hassio-addons/commit/52b4be23210849045cbf69ff59f84c1b63178de5))
- ⬆️ Update dependency eslint to v10.8.0 ([`e4e62c23`](https://github.com/FaserF/hassio-addons/commit/e4e62c235536208df3a9c360dc06aab0480eb34c))
- ⬆️ Update dependency brace-expansion to v5.0.8 [skip-tests] (#905) [skip-tests] ([`551dcdfd`](https://github.com/FaserF/hassio-addons/commit/551dcdfd0c9d03c9a50a5408fc57eeccffbd531a))

## 1.7.4 (2026-07-22)

### ✨ Features

- enrich contactCache with pushName from incoming messages #902 ([`8eb5cef1`](https://github.com/FaserF/hassio-addons/commit/8eb5cef11871fb1294d9e35b9ec1b799c5632d16))
- add changelog URL to update notifications ([`f06773eb`](https://github.com/FaserF/hassio-addons/commit/f06773eb4f017377c015b0ad32c8f9e11edb97ac))
- add contacts cache and check_number API (#902) ([`a44ab335`](https://github.com/FaserF/hassio-addons/commit/a44ab335378d65594085055d68c90994e1e9c998))
- add send_event API endpoint for WhatsApp Group Events ([`cd588b7c`](https://github.com/FaserF/hassio-addons/commit/cd588b7c82b888750b21fe094135811aca66e9f5))

### 🐛 Bug Fixes

- whatsapp contacts API endpoint ([`d26f79a2`](https://github.com/FaserF/hassio-addons/commit/d26f79a2da17793c4b2879e995a58e0e39d5a359))
- correct repository link in Web UI sidebar ([`3772c1e0`](https://github.com/FaserF/hassio-addons/commit/3772c1e090426f1341c180a98b0881c6cf499cfe))

### 📦 Dependencies

- small dependency security fix ([`02375626`](https://github.com/FaserF/hassio-addons/commit/0237562602d9253d77d5f475dba95ec57d54f444))
- ⬆️ Update dependency express-rate-limit to v8.6.0 (#897) [skip-tests] ([`7342c83d`](https://github.com/FaserF/hassio-addons/commit/7342c83d9b5ed33a5199efcbbf4558dd20a51857))
- ⬆️ Update dependency fastapi to v0.139.2 [skip-tests] (#896) [skip-tests] ([`d199f592`](https://github.com/FaserF/hassio-addons/commit/d199f5920f976ea45ad9f9143be739eec6865a80))
- ⬆️ Update dependency fastapi to v0.139.1 [skip-tests] (#895) [skip-tests] ([`c8f00a88`](https://github.com/FaserF/hassio-addons/commit/c8f00a88d9ab8596bd06daf513e36156cf32a689))

## 1.7.3 (2026-07-13)

### 🐛 Bug Fixes

- diagnostic sends to admin number if set, else own number; location Munich #875 ([`6a4995fc`](https://github.com/FaserF/hassio-addons/commit/6a4995fc3b0deaa510eeebc2e1b02f231edb6922))
- self-sent messages only in outbound queue, empty message fallback labels ([`ca4a09b5`](https://github.com/FaserF/hassio-addons/commit/ca4a09b57de410807ad8b536214004cc54787773))
- avoid false-positive passkey ceremony detection on startup/reconnect #875 ([`825ab600`](https://github.com/FaserF/hassio-addons/commit/825ab6001b3833107fff5bb655f08d8496630644))
- missing X-Auth-Token while sending messages ([`0e51e94a`](https://github.com/FaserF/hassio-addons/commit/0e51e94ab0fca8b4b2b14858420df07cdc4a1f47))

### 📦 Dependencies

- ⬆️ Update dependency eslint to v10.7.0 (#892) [skip-tests] ([`b019e185`](https://github.com/FaserF/hassio-addons/commit/b019e185a2b2900128fc167e72ba9f4b0cccd294))
- ⬆️ Update dependency uvicorn to v0.51.0 (#890) [skip-tests] ([`294323d9`](https://github.com/FaserF/hassio-addons/commit/294323d90be9c2ee2c472d51e2787ca855b83318))
- ⬆️ Update dependency bonjour-service to v1.4.3 [skip-tests] (#888) [skip-tests] ([`5b864987`](https://github.com/FaserF/hassio-addons/commit/5b8649870c594b72a19b61de07f6aed1f3637a49))
- ⬆️ Update dependency lru-cache to v11.5.2 [skip-tests] (#886) [skip-tests] ([`10b883e9`](https://github.com/FaserF/hassio-addons/commit/10b883e989254d1ea12a1fad6e1b3ac54efffc92))

## 1.7.2 (2026-07-07)

### 🐛 Bug Fixes

- initial DB setup ([`23e94ff0`](https://github.com/FaserF/hassio-addons/commit/23e94ff0b776fabd55b1356b6b2d80450db22ecf))

## 1.7.1 (2026-07-07)

### ✨ Features

- standalone docker image #880 ([`25e815a0`](https://github.com/FaserF/hassio-addons/commit/25e815a05816bc725c49dec3db793c0d3eb464d7))
- Optimize frontend for mobile UI ([`abc718b1`](https://github.com/FaserF/hassio-addons/commit/abc718b12b1d766b9f8a6abcd59887399400cf84))

### 🐛 Bug Fixes

- handle curl errors safely in startup script to prevent infinite restart loop ([`bf7c2ddf`](https://github.com/FaserF/hassio-addons/commit/bf7c2ddf33c4a155d569a9cbf41b2ee54e01713b))

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.50.2 (#881) [skip-tests] ([`f0a6339f`](https://github.com/FaserF/hassio-addons/commit/f0a6339f2f7c9d10b4aac9565e31b50711a78f09))
- ⬆️ Update dependency fastapi to v0.139.0 (#879) ([`ba1fe18d`](https://github.com/FaserF/hassio-addons/commit/ba1fe18d6b2dd50f1a7f9fc2248e4cb98ee72c76))

### 🚀 Other

- UI & UX improvements in web frontend ([`a6e40e64`](https://github.com/FaserF/hassio-addons/commit/a6e40e642289c531b1319119ad04160ed6b768f4))
- improved standalone whatsapp docker ([`b1909eef`](https://github.com/FaserF/hassio-addons/commit/b1909eef01a0d86edd797b334161519dccd4e10a))
- GitHub Actions to build WhatsApp solution into standalone docker container ([`a772cdab`](https://github.com/FaserF/hassio-addons/commit/a772cdabbd030d89496ecdc7adb1759d76b7ec7e))

## 1.7.0 (2026-07-01)

### ✨ Features

- expand ha-app-diag test steps and delete target message instead of initial message ([`5b0465e5`](https://github.com/FaserF/hassio-addons/commit/5b0465e5eab9f92caa3ebf71a2831cb3a7a7b35a))
- add passkey/status endpoint and login #875 ([`005ea175`](https://github.com/FaserF/hassio-addons/commit/005ea175804b64d56c8c06bdaad3707bd7165435))
- expose chat_count and group_count in /stats endpoint ([`a1e9f8ff`](https://github.com/FaserF/hassio-addons/commit/a1e9f8ffee5e4542e46567fb6969aca601b0a808))

### 🐛 Bug Fixes

- false positive passkey detection ([`9313e11a`](https://github.com/FaserF/hassio-addons/commit/9313e11a324c4730308048b1c23daa976b9f5f90))
- small bugs introduced in new UI ([`ad470213`](https://github.com/FaserF/hassio-addons/commit/ad470213480b2465c3f58818b11eb651cd771154))
- connected device info in app frontend ([`25a2ff02`](https://github.com/FaserF/hassio-addons/commit/25a2ff020a6a5d9dcae78ccc7fd02463138c9176))
- new account detection ([`3b1c2c37`](https://github.com/FaserF/hassio-addons/commit/3b1c2c376bd4a2a4a3934ab0258545d190a7f77d))
- clear session.sock immediately before logout to prevent close event race condition deleting custom sessions ([`e870274a`](https://github.com/FaserF/hassio-addons/commit/e870274aa59cdd19f14e34a1b5c7fec2b872971f))
- reset isConnecting flag to false when deleting session to allow fresh QR code generation ([`d0abca6b`](https://github.com/FaserF/hassio-addons/commit/d0abca6bf49679e99aa41b9ed18aebe36bc0c028))

### 📦 Dependencies

- ⬆️ Update dependency playwright to v1.61.0 (#873) [skip-tests] ([`388f7b47`](https://github.com/FaserF/hassio-addons/commit/388f7b47a22d3f06229646692584e3aeb8d6f05c))
- ⬆️ Update dependency fastapi to v0.138.2 [skip-tests] (#871) [skip-tests] ([`4438d6ce`](https://github.com/FaserF/hassio-addons/commit/4438d6ce954d138efb3c7ad8042b3527acd8e68f))
- ⬆️ Update dependency eslint to v10.6.0 ([`a3b58b8a`](https://github.com/FaserF/hassio-addons/commit/a3b58b8a868d5edd40d97aa9e480ae9907e0ba72))
- ⬆️ Update dependency fastapi to v0.138.1 [skip-tests] (#864) [skip-tests] ([`63508388`](https://github.com/FaserF/hassio-addons/commit/6350838893aff499b548163096483d7300096a70))

### 🚀 Other

- Improve whatsapp frontend UI (#876) [skip-tests] ([`dc0c38de`](https://github.com/FaserF/hassio-addons/commit/dc0c38de3e49623dd26ec802cbe7f0229f706aa7))
- improved dev versioning with timestamps ([`e66f2182`](https://github.com/FaserF/hassio-addons/commit/e66f21825a3d9839df818bef66f025269d948a18))
- whatsapp: reset passkey flags on connect start to avoid stale approval logs (FaserF/hassio-addons#62) ([`8a661b2e`](https://github.com/FaserF/hassio-addons/commit/8a661b2e42e0fdfa82fd31e7a43d5e92034b6bce))
- improved api token storage from ha app ([`39946dc9`](https://github.com/FaserF/hassio-addons/commit/39946dc901a6f9c826e7f362cb550c508555be49))
- detect passkey ceremony and show user guidance #875 ([`90932b73`](https://github.com/FaserF/hassio-addons/commit/90932b73e37adace93da1ad27c630e1485c7d67a))
- add random delays to optimize anti account ban strategy ([`06926cce`](https://github.com/FaserF/hassio-addons/commit/06926cce481345376a15722f3da79d4c601fcec3))
- move Rocket.Chat bridge zip to rocketchat-app folder ([`d33a0035`](https://github.com/FaserF/hassio-addons/commit/d33a00353251817814dd95d53b6a8c4b2aaabb43))

## 1.6.3 (2026-06-27)

### 🐛 Bug Fixes

- bypass SSL checks for media fetching (fixes FaserF/ha-whatsapp#54) ([`6e4319fa`](https://github.com/FaserF/hassio-addons/commit/6e4319fa964aa3ee4c617f7080be4affcb15b587))
- prevent TimeoutError exceptions on mark_as_read and set_presence #832 ([`3cf27795`](https://github.com/FaserF/hassio-addons/commit/3cf2779515ed90e307f089e938c4d46a8dedddfb))

### 📦 Dependencies

- ⬆️ Update dependency link-preview-js to v4.0.4 [skip-tests] (#858) [skip-tests] ([`b403ac17`](https://github.com/FaserF/hassio-addons/commit/b403ac17233f3770cd5c5d14ed827f6e51581853))
- ⬆️ Update dependency bonjour-service to v1.4.2 [skip-tests] ([`cca7d505`](https://github.com/FaserF/hassio-addons/commit/cca7d505257d999488fc5d874cd36f1c4b22859d))
- download integrations from release zips and update workflows ([`d1b640b8`](https://github.com/FaserF/hassio-addons/commit/d1b640b86f729bf90fae51fe101553aa2010d1d0))
- ⬆️ Update dependency globals to v17.7.0 (#855) [skip-tests] ([`b7f0c7ee`](https://github.com/FaserF/hassio-addons/commit/b7f0c7eef4d1fd0f8aeb54f95efaa11cc3d9ebd4))

## 1.6.2 (2026-06-25)

### 🐛 Bug Fixes

- prevent TimeoutError exceptions on HA when calling mark_as_read and set_presence (#832)

## 1.6.1 (2026-06-22)

### 🐛 Bug Fixes

- pass seconds parameter to video and audio messages ([`e8437a05`](https://github.com/FaserF/hassio-addons/commit/e8437a05a7cf4d5207c1533be2b9999cd621d791))
- presence always online #848 ([`eada3db3`](https://github.com/FaserF/hassio-addons/commit/eada3db3cdc312e839ab91154225e380033198dc))

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.138.0 [skip-tests] (#850) ([`4ad3e487`](https://github.com/FaserF/hassio-addons/commit/4ad3e4879bc95b153712aff8e170664b3341475f))

## 1.6.0 (2026-06-16)

### 🐛 Bug Fixes

- correctly preserve @lid domains in JID normalization #678 ([`8611a874`](https://github.com/FaserF/hassio-addons/commit/8611a8744d304ddc018c5e96fe7eaaf762e4d43f))
- resolve JID mismatch in poll vote decryption #46 ([`79f7bf39`](https://github.com/FaserF/hassio-addons/commit/79f7bf3909f0c945dba473c0f799279abbdc9c37))
- pass seconds parameter to video and audio messages ([`eb64a83e`](https://github.com/FaserF/hassio-addons/commit/eb64a83ef32e38398d5afb310b62456060fb5daa))

### 📦 Dependencies

- updated dependencys for security fixes reported by dependabot ([`c5cd6570`](https://github.com/FaserF/hassio-addons/commit/c5cd6570c7f7217d19f091a4352bdfd39d7c03d9))
- ⬆️ Update Add-on base images to v21 [skip-tests] ([`2efc4ca0`](https://github.com/FaserF/hassio-addons/commit/2efc4ca058bca977cf5667d3778a6232d45b3ab2))

## 1.5.9 (2026-06-15)

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.137.1 [skip-tests] (#841) ([`637a8837`](https://github.com/FaserF/hassio-addons/commit/637a88370bcc9f4db38961b3befb2502d3fdda35))

## 1.5.8 (2026-06-15)

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.137.0 [skip-tests] (#839) [skip-tests] ([`62b9d2a8`](https://github.com/FaserF/hassio-addons/commit/62b9d2a8b805e0b03b70997644869f8c8e8025bb))
- ⬆️ Update eslint monorepo to v10.5.0 [skip-tests] ([`1dbd9a76`](https://github.com/FaserF/hassio-addons/commit/1dbd9a7623c43fe9d6b8b986d01b733d0dbd7b9a))
- ⬆️ Update dependency bonjour-service to v1.4.1 [skip-tests] (#833) [skip-tests] ([`3368976d`](https://github.com/FaserF/hassio-addons/commit/3368976ddfe127e5df94c236616afd1907d029fc))

## 1.5.7 (2026-06-04)

### 🐛 Bug Fixes

- await decryptPollVote for correct poll vote decryption #678 ([`29323fe5`](https://github.com/FaserF/hassio-addons/commit/29323fe587de65fc8a16ad9431b98edbdf16de7b))

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.49.0 [skip-tests] ([`d7351179`](https://github.com/FaserF/hassio-addons/commit/d735117997d0bba66e96582a0b9ee93ddd2c44f4))

### 🚀 Other

- Improved session stability #824 ([`6c9cc8a8`](https://github.com/FaserF/hassio-addons/commit/6c9cc8a8b372e91120fd1c083f29c0b0a623a54e))

## 1.5.6 (2026-06-02)

### 📦 Dependencies

- improved poll_update encryption FaserF/ha-whatsapp#46 ([`08413421`](https://github.com/FaserF/hassio-addons/commit/084134217a3d93d39b04e770394a89e05ef686b0))
- ⬆️ Update dependency eslint to v10.4.1 [skip-tests] (#823) [skip-tests] ([`5e07d445`](https://github.com/FaserF/hassio-addons/commit/5e07d445a6723d1de09ecae26e4b995f2f45d0af))
- ⬆️ Update dependency uvicorn to v0.48.0 [skip-tests] (#822) [skip-tests] ([`7a74ac15`](https://github.com/FaserF/hassio-addons/commit/7a74ac15b8e408e442283aeb07a2f1296e681646))
- ⬆️ Update dependency lru-cache to v11.5.1 [skip-tests] (#820) [skip-tests] ([`55aee81c`](https://github.com/FaserF/hassio-addons/commit/55aee81c4c5f34278b2a69c860481d70d62bcddc))
- ⬆️ Update dependency fastapi to v0.136.3 [skip-tests] (#818) [skip-tests] ([`4f1f9868`](https://github.com/FaserF/hassio-addons/commit/4f1f98682d72bedfe309be613d19b49452cd6b4a))
- ⬆️ Update dependency bonjour-service to v1.4.0 [skip-tests] (#817) [skip-tests] ([`b1ead44b`](https://github.com/FaserF/hassio-addons/commit/b1ead44bd85fbae288501ae0bdf95a88b7d27a23))
- build(deps): bump qs from 6.15.0 to 6.15.2 in /whatsapp/app in the npm_and_yarn group across 1 directory (#815) [skip-tests] ([`5e51291a`](https://github.com/FaserF/hassio-addons/commit/5e51291a3018bf86fb050ebdb2b24bf5dc498b2d))
- ⬆️ Update dependency lru-cache to v11.5.0 [skip-tests] (#813) [skip-tests] ([`600df2b9`](https://github.com/FaserF/hassio-addons/commit/600df2b9dcfe2e840d742d3e5d0f18c1d00f1878))
- ⬆️ Update dependency playwright to v1.60.0 [skip-tests] (#814) [skip-tests] ([`6b106d6d`](https://github.com/FaserF/hassio-addons/commit/6b106d6d540e97784d733b73e39aeb99fdafde99))
- build(deps): bump ws from 8.18.3 to 8.20.1 in /whatsapp/app in the npm_and_yarn group across 1 directory (#811) [skip-tests] ([`be3c388a`](https://github.com/FaserF/hassio-addons/commit/be3c388a0825d8ea7cd1a90437561bbf3a44a188))
- ⬆️ Update dependency @whiskeysockets/baileys to v7.0.0-rc13 [skip-tests] (#809) [skip-tests] ([`69d96942`](https://github.com/FaserF/hassio-addons/commit/69d9694232dace21003b81a5bb72389ff1a7baba))
- ⬆️ Update dependency eslint to v10.4.0 [skip-tests] (#806) [skip-tests] ([`af45d99a`](https://github.com/FaserF/hassio-addons/commit/af45d99a0792647f5ded7212c4e444e99eb197cd))

### 🚀 Other

- improved poll reaction #678 ([`052d00ed`](https://github.com/FaserF/hassio-addons/commit/052d00ed9fcfb847568a6fccfb73d7bdc3ed1159))
- fix rate-overlimit after reconnect FaserF/ha-whatsapp#47 ([`e8717485`](https://github.com/FaserF/hassio-addons/commit/e87174850c95c11732c61c31826aab1e6c328ce0))
- fix send_poll service saved to store FaserF/ha-whatsapp#45 ([`591ff60f`](https://github.com/FaserF/hassio-addons/commit/591ff60fa77a58871fc0e8427babb64d3b0f7624))

## 1.5.5 (2026-05-15)

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.47.0 [skip-tests] (#805) [skip-tests] ([`d3067835`](https://github.com/FaserF/hassio-addons/commit/d3067835ce0d1b07f46d0a023464646de61fbc31))
- ⬆️ Update dependency express-rate-limit to v8.5.2 [skip-tests] ([`a445fdcb`](https://github.com/FaserF/hassio-addons/commit/a445fdcbf40b5e164e05974b856d9308693ae86d))
- ⬆️ Update dependency @whiskeysockets/baileys to v7.0.0-rc11 [skip-tests] (#802) [skip-tests] ([`7ac5ecbb`](https://github.com/FaserF/hassio-addons/commit/7ac5ecbb8469d3275faede246a02b6738552b34e))
- build(deps): bump protobufjs from 8.0.1 to 8.2.0 in /whatsapp/app in the npm_and_yarn group across 1 directory (#801) [skip-tests] ([`2cd89d5e`](https://github.com/FaserF/hassio-addons/commit/2cd89d5ea812485b24cc6cb85049c20489922f1e))
- ⬆️ Update dependency link-preview-js to v4.0.3 [skip-tests] (#800) [skip-tests] ([`82c90a86`](https://github.com/FaserF/hassio-addons/commit/82c90a86f93dc0db798013886d182cb3fbb3ec15))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.1](https://github.com/hassio-addons/addon-base/releases/tag/20.1.1) [skip-tests] ([`c798075a`](https://github.com/FaserF/hassio-addons/commit/c798075ac062595a2e1a91754ab9768b47f20c46))
- ⬆️ Update dependency @whiskeysockets/baileys to v7.0.0-rc10 [skip-tests] (#795) [skip-tests] ([`64556fd8`](https://github.com/FaserF/hassio-addons/commit/64556fd8b39ccd8653293b0480c8b8fef2fcd878))
- ⬆️ Update dependency express-rate-limit to v8.5.1 [skip-tests] (#792) [skip-tests] ([`19379367`](https://github.com/FaserF/hassio-addons/commit/19379367a20011858a815ef9f3a9ffcb67ad1cc4))
- build(deps): bump link-preview-js from 3.2.0 to 4.0.1 in /whatsapp/app in the npm_and_yarn group across 1 directory (#789) [skip-tests] ([`2ec5f305`](https://github.com/FaserF/hassio-addons/commit/2ec5f305dd1753782dce6353e67b846666e177fe))
- ⬆️ Update dependency express-rate-limit to v8.5.0 [skip-tests] (#787) [skip-tests] ([`b9c5aabb`](https://github.com/FaserF/hassio-addons/commit/b9c5aabbd6c745f242a17788cf6f10df63c24ccf))
- ⬆️ Update dependency lru-cache to v11.3.6 [skip-tests] (#786) [skip-tests] ([`b16af1bf`](https://github.com/FaserF/hassio-addons/commit/b16af1bfd2d1be6620d94bd57641acd3d0add220))

## 1.5.4 (2026-05-04)

### 📦 Dependencies

- ⬆️ Update dependency globals to v17.6.0 [skip-tests] (#785) [skip-tests] ([`30dbea68`](https://github.com/FaserF/hassio-addons/commit/30dbea68157c36dd4aa7393f15766a127e8e2764))

### 🚀 Other

- fixed changelog base image links ([`297c9266`](https://github.com/FaserF/hassio-addons/commit/297c9266aff47d48ab8b78c12469436a86f2eefd))
- fixed changelog base image links ([`c464f4b3`](https://github.com/FaserF/hassio-addons/commit/c464f4b309a0e569cce87a2b2086bf181596eef5))
- prepare for 1.5.4 release ([`043a1069`](https://github.com/FaserF/hassio-addons/commit/043a1069c2f594ce535b340f8ea7f0a670273b1c))
- general stability improvements ([`cb4e9ce8`](https://github.com/FaserF/hassio-addons/commit/cb4e9ce86902ab78611f85fb6858b95a3bd4b03d))

## 1.5.3 (2026-04-30)

### 📦 Dependencies

- update cooldown on temp rate limit from whatsapp ([`4c8e16a3`](https://github.com/FaserF/hassio-addons/commit/4c8e16a366ad258d2c190470f7c3d3212be954c7))
- ⬆️ Update dependency playwright to v1.59.0 [skip-tests] (#778) [skip-tests] ([`b82653dc`](https://github.com/FaserF/hassio-addons/commit/b82653dcad29247838d708dd07d905f5a1ddbde5))
- ⬆️ Update dependency express-rate-limit to v8.4.1 [skip-tests] (#775) [skip-tests] ([`3c84a2d6`](https://github.com/FaserF/hassio-addons/commit/3c84a2d67e63de8db1d9ff095bba938d917c5d4e))

### 🚀 Other

- try to fix react to polls #678 ([`535833d2`](https://github.com/FaserF/hassio-addons/commit/535833d281c5013f948ef8b27543fd0dde77cd23))
- handle many sent messages with send queue for rate limits ([`8f846433`](https://github.com/FaserF/hassio-addons/commit/8f84643335f1bbf091a315a4976ad5697c86fc13))

## 1.5.2 (2026-04-24)

### ✨ Features

- allow pairing via phone number #774 ([`4247a0a4`](https://github.com/FaserF/hassio-addons/commit/4247a0a40a1fbd8346ec0bf12e965da46700f182))

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.136.1 [skip-tests] (#773) [skip-tests] ([`7feb3041`](https://github.com/FaserF/hassio-addons/commit/7feb3041e4d66ae29305ee7e24cb7a0756013b30))
- ⬆️ Update dependency uvicorn to v0.46.0 [skip-tests] (#770) [skip-tests] ([`97fcdefb`](https://github.com/FaserF/hassio-addons/commit/97fcdefbb3ba4f74a23f85cc91b18c04973d4f9d))
- ⬆️ Update dependency express-rate-limit to v8.4.0 [skip-tests] (#769) [skip-tests] ([`8f864b21`](https://github.com/FaserF/hassio-addons/commit/8f864b21b2394988a22425f1d6eef8cb2cd6001c))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.1.0](https://github.com/hassio-addons/app-base/releases/tag/v20.1.0) [skip-tests] ([`709f7882`](https://github.com/FaserF/hassio-addons/commit/709f7882b67adc67ab6f64370f1d900e9a71b2e1))
- ⬆️ Update dependency protobufjs to v8 [skip-tests] (#767) [skip-tests] ([`ab6ee70a`](https://github.com/FaserF/hassio-addons/commit/ab6ee70aa7b92061d249f3ab8081fd746133ea96))

### 🚀 Other

- allow Self messaging in Groups ([`529a109b`](https://github.com/FaserF/hassio-addons/commit/529a109b6d13a775645ddadf87281d47d209246d))
- use bug report template in github issue link ([`090cba45`](https://github.com/FaserF/hassio-addons/commit/090cba455f087a6ab70a3f1299bc68157914f43f))
- small improvement ([`9ac5fc69`](https://github.com/FaserF/hassio-addons/commit/9ac5fc69462c4811e416c8e5c518c79e172c1477))
- small code improvements ([`485e807a`](https://github.com/FaserF/hassio-addons/commit/485e807a6b8e989216de479c89700d2889b1c030))
- small frontend fixes & improvements ([`c417bc9c`](https://github.com/FaserF/hassio-addons/commit/c417bc9c6bae4027cca2a2e58567e56639ff8352))
- fixed homeassistant app base image links ([`99f50367`](https://github.com/FaserF/hassio-addons/commit/99f503679e9b461f86de82e91555442c700f843d))

## 1.5.1 (2026-04-21)

### ✨ Features

- option to configure auto mark as read ([`b0584fa2`](https://github.com/FaserF/hassio-addons/commit/b0584fa2c0e20c881ab534a4624e85bf4595e3ee))

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.45.0 [skip-tests] (#766) ([`012fe7c0`](https://github.com/FaserF/hassio-addons/commit/012fe7c05c9b0711fe907425db5128944ecb0b93))
- ⬆️ Update dependency eslint to v10.2.1 [skip-tests] (#762) [skip-tests] ([`7f19a807`](https://github.com/FaserF/hassio-addons/commit/7f19a807c1ac6174e399d4d6a45edfe3a05c4163))
- Bump protobufjs from 7.5.4 to 7.5.5 in /whatsapp/app in the npm_and_yarn group across 1 directory (#761) [skip-tests] ([`b6e579d7`](https://github.com/FaserF/hassio-addons/commit/b6e579d7b5ebdd052a461ce2adc82945639c4cc8))
- ⬆️ Update dependency fastapi to v0.136.0 [skip-tests] (#760) [skip-tests] ([`297d18fa`](https://github.com/FaserF/hassio-addons/commit/297d18fa50da231ff70226093ab1b950a4a5bdb3))
- ⬆️ Update dependency lru-cache to v11.3.5 [skip-tests] (#755) [skip-tests] ([`6b65159b`](https://github.com/FaserF/hassio-addons/commit/6b65159bd0f0d94d04be0c40092906471cabdfb2))
- ⬆️ Update dependency lru-cache to v11.3.4 [skip-tests] (#754) [skip-tests] ([`8f69f61c`](https://github.com/FaserF/hassio-addons/commit/8f69f61cfb289403cc2dec90a9d5f79cd2635df6))
- ⬆️ Update dependency globals to v17.5.0 [skip-tests] (#752) [skip-tests] ([`92ffa7da`](https://github.com/FaserF/hassio-addons/commit/92ffa7daa6e75d7499d2f2afb1da3ff7301497cc))
- fix docker build for musl dependency ([`5c5d45ee`](https://github.com/FaserF/hassio-addons/commit/5c5d45eee91ef4223b5feae85b87011977406dd5))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.3](https://github.com/hassio-addons/app-base/releases/tag/v20.0.3) [skip-tests] ([`d765bff1`](https://github.com/FaserF/hassio-addons/commit/d765bff148faae0ef9dfe1a7a4634b4fdc598592))

### 🚀 Other

- fix docker build ([`db25a412`](https://github.com/FaserF/hassio-addons/commit/db25a4124eab24641d43807fc7b97df694d6e758))
- fix docker build in newer alpine version ([`7a040ec8`](https://github.com/FaserF/hassio-addons/commit/7a040ec8304f4f6ffc2a5dbbcc237ef19e9aca10))
- fix docker build in newer alpine version ([`2fcb0e33`](https://github.com/FaserF/hassio-addons/commit/2fcb0e33989a51b0ce36a32544b0281b8d82279f))
- small fix ([`fb4c9f1e`](https://github.com/FaserF/hassio-addons/commit/fb4c9f1ef6e702318f1b296db67aa3b8c824b7c1))
- only search files if folder exists ([`937106d3`](https://github.com/FaserF/hassio-addons/commit/937106d3053ab164dd74d977f0f985e5b188f0ab))

## 1.5.0 (2026-04-09)

### ✨ Features

- allow polls with multiple replies ([`80f4cbd8`](https://github.com/FaserF/hassio-addons/commit/80f4cbd8423f116e0b1bfe0278d4a788ba23d832))

### 🚀 Other

- fixed self messaging ([`1ff20d14`](https://github.com/FaserF/hassio-addons/commit/1ff20d14b18e138778aabd84fbb4fc4b260c8c7f))
- fix HA list usage ([`e4636cd1`](https://github.com/FaserF/hassio-addons/commit/e4636cd1b2a8e60b1a3c23523b8d08a1a22c24b2))
- remove temp Bayleys fix ([`346742a2`](https://github.com/FaserF/hassio-addons/commit/346742a23cdeb19c117aaba7c33bf56bf867fda5))
- small HA app fixes ([`380ca2d0`](https://github.com/FaserF/hassio-addons/commit/380ca2d04e02d5a9da59c33f5c7eb2557f267e2a))
- Improved self messaging ([`be182a3c`](https://github.com/FaserF/hassio-addons/commit/be182a3c4aae1b6a8e3bb49a83b84718be1099a8))
- HA list interpretation fixes ([`4159d335`](https://github.com/FaserF/hassio-addons/commit/4159d33573e37cd633c097935a3efa47c84f1728))
- robust ingress auth and restore /apps/ links ([`1ec04eb3`](https://github.com/FaserF/hassio-addons/commit/1ec04eb3bebea8dcbf983d9d6340d303be6af7d7))
- resolve link validation 404s and typos ([`5c06b173`](https://github.com/FaserF/hassio-addons/commit/5c06b17353ff711a1c9f526ac51f4f8631c76007))

### 📦 Dependencies

- ⬆️ Update dependency lru-cache to v11.3.3 [skip-tests] ([`9c97264c`](https://github.com/FaserF/hassio-addons/commit/9c97264c51586a3ec10b7f5c8eaa06e61091e8bd))
- ⬆️ Update Add-on base images [skip-tests] (#713) ([`9e108e8f`](https://github.com/FaserF/hassio-addons/commit/9e108e8f57386150d955808ab69abf14fca64c0e))
- ⬆️ Update dependency lru-cache to v11.3.2 [skip-tests] (#733) [skip-tests] ([`b29111aa`](https://github.com/FaserF/hassio-addons/commit/b29111aa106a1205516fcc847345698a95275adf))
- ⬆️ Update dependency uvicorn to v0.44.0 [skip-tests] (#732) [skip-tests] ([`c4061b6b`](https://github.com/FaserF/hassio-addons/commit/c4061b6b8887c58ace7576fb44217593df7041a9))
- ⬆️ Update dependency lru-cache to v11.3.0 [skip-tests] (#730) [skip-tests] ([`c5a36f98`](https://github.com/FaserF/hassio-addons/commit/c5a36f98bd1fc1cba0cb63f4c4ce0393e8578215))
- ⬆️ Update dependency eslint to v10.2.0 [skip-tests] (#722) [skip-tests] ([`8c69ce7a`](https://github.com/FaserF/hassio-addons/commit/8c69ce7a85411ce23a2a7359fe09dacd939a0a7a))
- ⬆️ Update dependency uvicorn to v0.43.0 [skip-tests] (#723) [skip-tests] ([`2676dece`](https://github.com/FaserF/hassio-addons/commit/2676dece0d56134b1f7a70f969c0550830faf7bc))
- ⬆️ Update dependency fastapi to v0.135.3 [skip-tests] (#717) [skip-tests] ([`1bb75581`](https://github.com/FaserF/hassio-addons/commit/1bb75581d9dfe09c2bc2c5f003b5d365e3050ec6))
- ⬆️ Update dependency express-rate-limit to v8.3.2 [skip-tests] (#712) [skip-tests] ([`a70fff15`](https://github.com/FaserF/hassio-addons/commit/a70fff15a48e322085d50c80297f7be19123fe69))
- build(deps): bump path-to-regexp from 8.3.0 to 8.4.0 in /whatsapp/app in the npm_and_yarn group across 1 directory (#709) [skip-tests] ([`70bd10f8`](https://github.com/FaserF/hassio-addons/commit/70bd10f8ec3db52812980092ffb60c38f95f1df2))
- ⬆️ Update dependency fastapi to v0.135.2 [skip-tests] (#699) [skip-tests] ([`37f1f1f9`](https://github.com/FaserF/hassio-addons/commit/37f1f1f9c858d288e8b88d86d5d39a0f97639f39))
- ⬆️ Update dependency eslint to v10.1.0 [skip-tests] (#694) [skip-tests] ([`c0bd254b`](https://github.com/FaserF/hassio-addons/commit/c0bd254bf7eb20489c987df3d311c685f37427f4))
- update home-assistant.io/addons/ to /apps/ and remove ignore ([`35318ec8`](https://github.com/FaserF/hassio-addons/commit/35318ec8f6d1c5be470aace8f13a1ac617fd9b85))
- build(deps-dev): bump flatted from 3.3.3 to 3.4.2 in /whatsapp/app in the npm_and_yarn group across 1 directory (#693) [skip-tests] ([`6d1bee1d`](https://github.com/FaserF/hassio-addons/commit/6d1bee1db6bec19c865b169c0f8b7141953de9eb))

### 🛠️ Other Improvements

- remove n8n ([`5527a8ef`](https://github.com/FaserF/hassio-addons/commit/5527a8efd422443dbe3ea0bd2583a5a08605ae94))
- app version injection improvements ([`63580a20`](https://github.com/FaserF/hassio-addons/commit/63580a201a16724ac7712b1ed52c4f195ab05fe4))
- remove default config values ([`74346eb7`](https://github.com/FaserF/hassio-addons/commit/74346eb75c99ea420ce8494ad59512c1507cb24f))
- Add stage tags ([`75528e61`](https://github.com/FaserF/hassio-addons/commit/75528e6193a0ce55537d2f89fe6069a703f7da88))
- more small linter improvements ([`c1c2a452`](https://github.com/FaserF/hassio-addons/commit/c1c2a4528971f3fdc96892b37f5f6af6ae246c43))
- linter fixes & improved default app banner ([`19bc94d9`](https://github.com/FaserF/hassio-addons/commit/19bc94d9e306bb9f425a2a96bbb94dc47809cead))

## 1.4.8 (2026-03-19)

### ✨ Features

- new feat: sensor to display chats and group informations ([`0659b38d`](https://github.com/FaserF/hassio-addons/commit/0659b38d46d49d1df376eb740b745079bc81d4d4))

### 📦 Dependencies

- build(deps): bump music-metadata from 11.10.3 to 11.12.3 in /whatsapp/app in the npm_and_yarn group across 1 directory (#692) [skip-tests] ([`7856b5a2`](https://github.com/FaserF/hassio-addons/commit/7856b5a228aaa7e2221fad70f706d4d9dcfcb4be))

### 🚀 Other

- small qol improvements ([`b360430f`](https://github.com/FaserF/hassio-addons/commit/b360430fde43d889aeaad09f481ba0d7c682df7e))
- small fix for polls #678 ([`dc6578fc`](https://github.com/FaserF/hassio-addons/commit/dc6578fc8a5a65868758606d21e280a206fdac06))
- fix chats not being marked as read ([`b57815de`](https://github.com/FaserF/hassio-addons/commit/b57815de5f61df6c87d9bc41cb8b284a03105e62))
- Improved polls fetching #678 ([`d630bdcc`](https://github.com/FaserF/hassio-addons/commit/d630bdccf9936e3c09cdc5facb48ab446b83a915))
- improved poll handling #678 ([`258ed476`](https://github.com/FaserF/hassio-addons/commit/258ed4760894994ed0dcc7c9f15cc39ae0204f33))

## 1.4.7 (2026-03-17)

### ✨ Features

- addon health check ([`cf3ea34e`](https://github.com/FaserF/hassio-addons/commit/cf3ea34e56c603562e09547019d9eb0787026d94))

### 🚀 Other

- fix node module folder not found ([`a161334e`](https://github.com/FaserF/hassio-addons/commit/a161334e1588f3199445f47973bd28158287f782))
- Release Version 1.4.6 ([`db03032b`](https://github.com/FaserF/hassio-addons/commit/db03032b700f9c7cea86db56d5cb12da36a75ae4))
- Revise changelog to reflect version 1.4.6 ([`f6bf85c7`](https://github.com/FaserF/hassio-addons/commit/f6bf85c712f93c3d70dae5a3c22830a8432e23c0))

## 1.4.6 (2026-03-17)

### 🚀 Other

- Improved error handling ([`ecd218a9`](https://github.com/FaserF/hassio-addons/commit/ecd218a937dac8dd1d78eb46c03ad7bd839ebb3f))
- fix index crashing #687 ([`085e87c1`](https://github.com/FaserF/hassio-addons/commit/085e87c15e13b962184202a0d288a5dd2a2b15e6))
- ⬆️ Update dependency uvicorn to v0.42.0 [skip-tests] ([`e8b29f28`](https://github.com/FaserF/hassio-addons/commit/e8b29f283a78a88b5c76f115ce64c3da3868c491))

## 1.4.5 (2026-03-16)

### 🐛 Bug Fixes

- mDNS stealth mode persistence and QR code staleness ([`b695b181`](https://github.com/FaserF/hassio-addons/commit/b695b1815683c5eb7646fb2a5ff78caab983639f))
- mDNS discovery cleanup and slug-based naming ([`bcd890bd`](https://github.com/FaserF/hassio-addons/commit/bcd890bded43445d8abbe8c779ab424df66cb5c4))
- poll vote decryption and message store persistence ([`3b589369`](https://github.com/FaserF/hassio-addons/commit/3b589369a1c182f289b1a3f933bfc4877bc8047a))

### 📦 Dependencies

- ⬆️ Update dependency link-preview-js to v4 [skip-tests] (#682) [skip-tests] ([`9ad7b650`](https://github.com/FaserF/hassio-addons/commit/9ad7b650ae1a00e6c343af80ffb3fb1c64556866))

## 1.4.4 (2026-03-16)

### 📦 Dependencies

- Update README.md ([`e87a0ec7`](https://github.com/FaserF/hassio-addons/commit/e87a0ec727012f813bbe42973d88c5f97910f5c4))
- ⬆️ Update dependency lru-cache to v11.2.7 [skip-tests] ([`febdf11f`](https://github.com/FaserF/hassio-addons/commit/febdf11f4f077bb7b4aa8e23bfb7175135e2c23b))

### 🚀 Other

- fixed api limit throttling #674 ([`8dfd3687`](https://github.com/FaserF/hassio-addons/commit/8dfd3687f69455f50c47e50523ff0ddc823834a7))
- secure first setup ([`632c2dd1`](https://github.com/FaserF/hassio-addons/commit/632c2dd1cb59ebcbb55ce49033d5e7b869436481))
- change baseMDNSName ([`c94f8ccb`](https://github.com/FaserF/hassio-addons/commit/c94f8ccbdbcbfd7ec48a0280d5b0d615df8b50fa))
- finally fully fix ha integration auto discovery ([`c6643541`](https://github.com/FaserF/hassio-addons/commit/c664354167064eda4237864804b3d30630702ce6))
- prefil app secret secretly on first setup ([`97bcb06c`](https://github.com/FaserF/hassio-addons/commit/97bcb06c2b52be0c4a185deb8f6af281b7baa350))
- fix ha integration auto discovery ([`fcac8635`](https://github.com/FaserF/hassio-addons/commit/fcac86358eb64bb00e5645f9cdc679523ca00f75))
- submit reconnect reason in admin message ([`34f4eafa`](https://github.com/FaserF/hassio-addons/commit/34f4eafa4194a3d92a3f24a7feae199850c17f3e))
- improved requests from HA bypassing ([`f81b6ab6`](https://github.com/FaserF/hassio-addons/commit/f81b6ab6c38232f1aa88e37ff928813f66c6b377))
- fixed reacting to polls #678 ([`02f7b3bc`](https://github.com/FaserF/hassio-addons/commit/02f7b3bce1ee02612e739a11caba28349e918bef))
- fixed trust proxy usage ([`58f158f8`](https://github.com/FaserF/hassio-addons/commit/58f158f895096886d0f7dd47e91475d6ca19f20f))

## 1.4.3 (2026-03-14)

### 📦 Dependencies

- ⬆️ Update dependency globals to v17.4.0 [skip-tests] ([`7f849b46`](https://github.com/FaserF/hassio-addons/commit/7f849b46f81550326e7d9579f1494588029ca2a1))
- ⬆️ Update dependency fastapi to v0.135.1 [skip-tests] ([`2e785b19`](https://github.com/FaserF/hassio-addons/commit/2e785b198a961c2ecb2e1eeb4336981954f05b82))

### 🚀 Other

- use trust proxy ([`ee0563c4`](https://github.com/FaserF/hassio-addons/commit/ee0563c483227cff436012bd9fbb80f8348a88f9))
- fix request denied for too many requests #674 ([`549407c6`](https://github.com/FaserF/hassio-addons/commit/549407c6484f6ceaf08d694d67c589e59273f41e))

## 1.4.2 (2026-03-14)

### 📦 Dependencies

- build(deps): bump file-type ([`3722ea7b`](https://github.com/FaserF/hassio-addons/commit/3722ea7b49f0af93417a379bd0717547e8c15433))

## 1.4.1 (2026-03-13)

### 📦 Dependencies

- Update events.js ([`2d379776`](https://github.com/FaserF/hassio-addons/commit/2d37977639682d87adfbcd7bba3dc35f3675034a))
- Update index.js ([`ea9a0aa9`](https://github.com/FaserF/hassio-addons/commit/ea9a0aa98cea774c693add6539fbc116f9f2ebe1))
- ⬆️ Update dependency eslint to v10.0.3 [skip-tests] ([`9600b912`](https://github.com/FaserF/hassio-addons/commit/9600b912eaf60cbcc4d0e1e5d3557e3a5dd5bd2b))

### 🚀 Other

- add missing translations & linter fixes ([`125eb268`](https://github.com/FaserF/hassio-addons/commit/125eb2687c6089ba0ef09cbcafd6b217442f24b3))
- fix token generation ([`5e19f834`](https://github.com/FaserF/hassio-addons/commit/5e19f834d29526c5db89ff0344ddf7c62d91d9bd))
- small fixes ([`ede97d87`](https://github.com/FaserF/hassio-addons/commit/ede97d87442adae5d68fdae6aab93ddec87f0499))
- redact username in webhook ([`55e77fa6`](https://github.com/FaserF/hassio-addons/commit/55e77fa6da8765e760e1730ac31b85622e368171))
- improved options handling ([`aa4c3f25`](https://github.com/FaserF/hassio-addons/commit/aa4c3f25e57c90f05172b755a831594ac636142e))
- refactor index.js for maintainability ([`afe87306`](https://github.com/FaserF/hassio-addons/commit/afe87306fed869096f4881cc04d9d41ab3ac48eb))
- Improved bot & admin messages #671 ([`ef24ff09`](https://github.com/FaserF/hassio-addons/commit/ef24ff099e99a63c821687a975c9dcc41779a5af))
- add dark mode support for dashboard ([`2b84f0b2`](https://github.com/FaserF/hassio-addons/commit/2b84f0b21f8a14b4e3209b72a4035b723d32be6e))
- small fix ([`913267d0`](https://github.com/FaserF/hassio-addons/commit/913267d07ee175c3b090de681ed4d7a0ac3ce6d6))

## 1.4.0 (2026-03-12)

### ✨ Features

- **Admin Status Notifications**: Automated WhatsApp alerts for connectivity loss, Home Assistant restarts, and successful updates (Core, Addon, Integration).
- **Persistent State Tracking**: Stores system versions and connection timestamps to provide accurate downtime and update reports.
- **Smart Welcome Message**: Role-aware greeting for new users (Admin vs Standard) on first contact.
- **Admin Command Suite**: Expanded `ha-app-*` commands for diagnostics, logs, and status checks.
- **Rate Limiting**: Improved rolling-window rate limits for status commands for non-admin users.

### 🛠️ Fixes & Improvements

- **Admin Authentication**: Fixed issues with `ADMIN_NUMBERS` environment variable loading and number normalization.
- **Web UI**: Corrected "Raw Backend Logs" button link for better Ingress compatibility.
- **Dependencies**: Added `link-preview-js` to resolve Baileys preview generation errors.
- **Performance**: Optimized memory usage and connection stability.

## 1.3.2 (2026-02-24)

### 📦 Dependencies

- ⬆️ Update dependency uvicorn to v0.41.0 [skip-tests] (#659) [skip-tests] ([`c2069dd2`](https://github.com/FaserF/hassio-addons/commit/c2069dd24ae15b511917d0bad68b48f2c70116aa))
- ⬆️ Update dependency fastapi to v0.132.0 [skip-tests] (#658) [skip-tests] ([`9f3b2ed5`](https://github.com/FaserF/hassio-addons/commit/9f3b2ed5abeb2bdd74e7116e1846e596822bc901))
- ⬆️ Update dependency pino to v10.3.1 [skip-tests] (#656) [skip-tests] ([`81d9249f`](https://github.com/FaserF/hassio-addons/commit/81d9249f557722e7421db245110f0302a9c00bb7))

### 🚀 Other

- Workaround for whatsapp login #661 ([`9ec229cc`](https://github.com/FaserF/hassio-addons/commit/9ec229cc3881c9a0494a6e7af5247580f0d9d351))

## 1.3.1 (2026-02-23)

### 📦 Dependencies

- ⬆️ Update dependency eslint to v10.0.1 [skip-tests] ([`c461d635`](https://github.com/FaserF/hassio-addons/commit/c461d635ebefc4dc23b559b7e322532618febfd4))

### 🚀 Other

- another fix for buttons & lists #653 ([`e10b91fa`](https://github.com/FaserF/hassio-addons/commit/e10b91fa33e83745a81d3da524b59677c2399394))
- try to fix buttons&lists #653 ([`019b3228`](https://github.com/FaserF/hassio-addons/commit/019b32286a879fe9fb9753868620c66eade89882))

## 1.3.0 (2026-02-23)

### ✨ Features

- new feat: quoting on replying (#651) [skip-tests] ([`e839f6f1`](https://github.com/FaserF/hassio-addons/commit/e839f6f1165448f7df733d581797c3dad50fff83))

### 📦 Dependencies

- Update README information with support info ([`c70fff01`](https://github.com/FaserF/hassio-addons/commit/c70fff01378d531e3dffc35dc2bf94b49237f541))
- Update index.js ([`e53e7090`](https://github.com/FaserF/hassio-addons/commit/e53e7090118925ee112df381baabe707025d320d))
- Update index.js ([`022cbd47`](https://github.com/FaserF/hassio-addons/commit/022cbd479c9a7875893106d101915ec299d97aa8))
- Update index.js ([`4ee59a06`](https://github.com/FaserF/hassio-addons/commit/4ee59a06a0f1978f66fb8964dfc882f9ae38e7d5))

### 🚀 Other

- add support to track sent to myself ([`829970f4`](https://github.com/FaserF/hassio-addons/commit/829970f48afea122458974494722dc3f27a02c75))

## 1.2.4 (2026-02-19)

### ✨ Features

- Save Media to Folder #638 ([`776e93a0`](https://github.com/FaserF/hassio-addons/commit/776e93a0e89567d7e29c8ce752e3881f837be79b))

### 📦 Dependencies

- Bump qs from 6.14.1 to 6.14.2 in /whatsapp/app ([`d7a6b3cb`](https://github.com/FaserF/hassio-addons/commit/d7a6b3cb3f19069be4da98909d4397fb256c5bf1))
- ⬆️ Update dependency fastapi to v0.128.5 [skip-tests] (#648) [skip-tests] ([`11a4910c`](https://github.com/FaserF/hassio-addons/commit/11a4910c88736d855e1c8b82493288b211834716))
- ⬆️ Update eslint monorepo to v10 [skip-tests] (major) (#646) [skip-tests] ([`edb864cd`](https://github.com/FaserF/hassio-addons/commit/edb864cd199b73b69d5972e148e80580800c27eb))
- Update run ([`3325e9b0`](https://github.com/FaserF/hassio-addons/commit/3325e9b0f5512866fdcf1bb4d0d9fceb0b56c968))
- Update run ([`d9082883`](https://github.com/FaserF/hassio-addons/commit/d9082883c4021d15774fc8f4ed894277c2e4d6a5))

### 🚀 Other

- test fixes ([`6aa2141b`](https://github.com/FaserF/hassio-addons/commit/6aa2141b7932f265222ed644f78d0b49b54fcae0))
- small fix ([`082ba3bf`](https://github.com/FaserF/hassio-addons/commit/082ba3bf0ece5128e3c9426b3ed102c0ec7b488e))
- supervisor test fix ([`e6652e3d`](https://github.com/FaserF/hassio-addons/commit/e6652e3d964021b110591b8faed30b6464ce6e34))
- small fixes & linter improvements ([`33150324`](https://github.com/FaserF/hassio-addons/commit/331503241aa11ccfb398a6cbf5b850aeec084ef2))
- typo fix ([`aac68309`](https://github.com/FaserF/hassio-addons/commit/aac68309f43eb6c6029d4fbf12db3649aedcf304))
- replace addon with app naming ([`05d882aa`](https://github.com/FaserF/hassio-addons/commit/05d882aa52388a12c679b6a1876ba529b041adbc))
- Linter fixes ([`5fa8fca4`](https://github.com/FaserF/hassio-addons/commit/5fa8fca4bfabea6d9334340f98ff57bb89ea9ed5))
- linter fixes ([`42dc2b9b`](https://github.com/FaserF/hassio-addons/commit/42dc2b9bc0e0d83ae9ac7673261ed6d89661597e))

## 1.2.3 (2026-02-07)

### ✨ Features

- last_sent last_failed last_recieved ([`2914df1a`](https://github.com/FaserF/hassio-addons/commit/2914df1ac839b50b61058dcfd1a69894e5be4775))

### 📦 Dependencies

- ⬆️ Update dependency fastapi to v0.128.4 [skip-tests] ([`ad0c5a49`](https://github.com/FaserF/hassio-addons/commit/ad0c5a492cea6e565c22e7b4b08ed361d356aeca))
- ⬆️ Update dependency fastapi to v0.128.1 [skip-tests] (#635) [skip-tests] ([`683b7e63`](https://github.com/FaserF/hassio-addons/commit/683b7e63194e4b9f098db389444277659ccd7437))
- ⬆️ Update dependency globals to v17.3.0 [skip-tests] (#631) [skip-tests] ([`15dd1b1c`](https://github.com/FaserF/hassio-addons/commit/15dd1b1ce5317c96efc2649ac83c1d6fefbdbe12))

### 🚀 Other

- CI & Linter fixes ([`f14e1e62`](https://github.com/FaserF/hassio-addons/commit/f14e1e6259a33a82f6321be9a71b9b41b0e82ea2))
- Follow new Homeassistant Apps naming ([`a63066b1`](https://github.com/FaserF/hassio-addons/commit/a63066b111f275f9b359bf0e1cea3c49a14fb31c))
- Add support for Multiple WhatsApp instances #626 (#630) [skip-tests] ([`a039be95`](https://github.com/FaserF/hassio-addons/commit/a039be95e2bf92722f701c1fa2ccfbac2cbf5224))
- another fix for "sender" does not contain phone number #612 ([`5fc82618`](https://github.com/FaserF/hassio-addons/commit/5fc826182ac6f31a3ddb106305737c894a9a456c))

## 1.2.2 (2026-01-29)

### 📦 Dependencies

- ⬆️ Update dependency globals to v17 [skip-tests] (#620) [skip-tests] ([`dd8268fa`](https://github.com/FaserF/hassio-addons/commit/dd8268fa9ef57754a337889a65121019ce94e281))

### 🚀 Other

- Fix notification marked as read wrongly ([`47fd27c5`](https://github.com/FaserF/hassio-addons/commit/47fd27c5e3974f8078812e5f2b1e79b873c39ae9))
- Link fixes ([`80a29ecd`](https://github.com/FaserF/hassio-addons/commit/80a29ecd14061b993f8fcde6d8c1865d15cce14e))

## 1.2.1 (2026-01-29)

### 🚀 Other

- startup hotfix #612 ([`7308f907`](https://github.com/FaserF/hassio-addons/commit/7308f9072c909e4b94eeaca049992cc8181ecf22))

## 1.2.0 (2026-01-29)

### 📦 Dependencies

- fix App startups after base image update 20.0.0 (#617) [skip-tests] ([`04c90f6d`](https://github.com/FaserF/hassio-addons/commit/04c90f6d2ea1a75af00b8f6d80ed170271f144d1))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v[20.0.1](https://github.com/hassio-addons/app-base/releases/tag/v20.0.1) [skip-tests] (#618) ([`62a7ed57`](https://github.com/FaserF/hassio-addons/commit/62a7ed5794451961add1f8ec065f5cbe863d1623))
- ⬆️ Update ghcr.io/hassio-addons/base Docker tag to v20 [skip-tests] (#616) ([`09e8340b`](https://github.com/FaserF/hassio-addons/commit/09e8340b06c4263037fab6cf6d90fc913c7f99d5))

### 📝 Documentation

- Readme improvements ([`8a12ebd4`](https://github.com/FaserF/hassio-addons/commit/8a12ebd40149adb39f056b7dc3e10f1dd02853cb))

### 🚀 Other

- fix crash on startup #612 ([`4adf7948`](https://github.com/FaserF/hassio-addons/commit/4adf7948df868a37885e3701cdb3620184624b8f))

## 1.1.1 (2026-01-28)

### 🚀 Other

- add support for media download ([`e621eb57`](https://github.com/FaserF/hassio-addons/commit/e621eb57766925c548e0a8b9cf293560456de2ea))

### 📌 Release Note

- trigger event parameter improvements

## 1.1.0 (2026-01-28)

### ✨ Features

- add contact send support ([`005c344e`](https://github.com/FaserF/hassio-addons/commit/005c344ea2009213eaf0118bf1e1dfc2d299665d))
- add native commands ([`194e5c7b`](https://github.com/FaserF/hassio-addons/commit/194e5c7b4b2cebefeceef66731ab977646ac5168))
- add list message support ([`7f7ab731`](https://github.com/FaserF/hassio-addons/commit/7f7ab731e774ab62c22c3742cf9f01a1c7302d85))
- add dynamic webhook handling ([`3f19c158`](https://github.com/FaserF/hassio-addons/commit/3f19c1580ebfd8a227ba7f1a2652854f6cd22eed))
- add delete and edit message support ([`8e0d56d5`](https://github.com/FaserF/hassio-addons/commit/8e0d56d504e98c1cf12de504a0cd27c87e7c4a68))
- new feat: send documents, video, audio ([`b95c0352`](https://github.com/FaserF/hassio-addons/commit/b95c03523daf8ee80e746e38f9ea99601bfc8a19))

### 📦 Dependencies

- Update index.js ([`b0b08871`](https://github.com/FaserF/hassio-addons/commit/b0b088710726663649dc7c40621308625f3a262e))

### 📌 Release Note

- Many new features implemented & docs improved

## 1.0.5 (2026-01-27)

### 📦 Dependencies

- api update check fixes ([`8f655571`](https://github.com/FaserF/hassio-addons/commit/8f655571b67397358509ee481ee2b38c86f731d4))
- Update index.js ([`ab1af570`](https://github.com/FaserF/hassio-addons/commit/ab1af5706ab350ab948fb43bcab315245d0b93d5))

## 1.0.4 (2026-01-27)

### 🚀 Other

- App startup fixes ([`eb9bdab9`](https://github.com/FaserF/hassio-addons/commit/eb9bdab96fe890d2da644eda261463a74fada494))

## 1.0.3 (2026-01-27)

- Same as V1.0.2, only re-released due to release issues

## 1.0.2 (2026-01-27)

### 📦 Dependencies

- Update README.md ([`46d775f5`](https://github.com/FaserF/hassio-addons/commit/46d775f5349c467451112f26b43ea49ce8eb27b8))

### 🚀 Other

- docs improvements for new webhook ([`f4c7081e`](https://github.com/FaserF/hassio-addons/commit/f4c7081e67ee91ca187819b7bc89436dee9b86ce))
- logging improvements & webhook support ([`13c29dd0`](https://github.com/FaserF/hassio-addons/commit/13c29dd024c5b445b89364ab980e5b6f11feb85c))
- fix auto mark as read ([`a6839b9a`](https://github.com/FaserF/hassio-addons/commit/a6839b9a14338df4b7507570cd5593bb04585a92))

### 📌 Release Note

- Add Webhook (& Rocketchat) Bridge Support

## 1.0.1 (2026-01-27)

### ✨ Features

- New feat: mark as read ([`ccb7481a`](https://github.com/FaserF/hassio-addons/commit/ccb7481a3b76973abd494435973c8a84ded6a0d1))

### 📦 Dependencies

- Update run ([`7543f689`](https://github.com/FaserF/hassio-addons/commit/7543f689d54a597a5e2b23a758559fc457757300))
- Update run ([`6beffe22`](https://github.com/FaserF/hassio-addons/commit/6beffe22f6fe2c7eedf45d09aa6466464f89ef6d))
- Update run ([`04632824`](https://github.com/FaserF/hassio-addons/commit/04632824c299ba8242d31e8b1b2771007a1e6931))
- Update check fix ([`6f7e4167`](https://github.com/FaserF/hassio-addons/commit/6f7e4167439ae0c58395718f31591f3340ddba00))
- improved auto integration update ([`fd5b6a6e`](https://github.com/FaserF/hassio-addons/commit/fd5b6a6ecece07a3099b86cba1234dec3a07c511))
- update docs ([`d7566a39`](https://github.com/FaserF/hassio-addons/commit/d7566a39491efa3d78604939e60cace6a630e3f1))

### 🚀 Other

- small fix ([`69a6062c`](https://github.com/FaserF/hassio-addons/commit/69a6062cab8f624d33a8c6ec7c82cf7e595d3bb7))
- host network improvements ([`b7634534`](https://github.com/FaserF/hassio-addons/commit/b7634534132c08d2bdcade772feff3bd79543feb))
- improved auto-discovery ([`f91a18da`](https://github.com/FaserF/hassio-addons/commit/f91a18daf0e75e2e6d0b3a4882f20391c73abf2a))

## 1.0.0 (2026-01-26)

### 📦 Dependencies

- Update index.js ([`b43ea6c2`](https://github.com/FaserF/hassio-addons/commit/b43ea6c260ddc62566523008cd31b450a088bf8c))
- Update index.js ([`3e421c66`](https://github.com/FaserF/hassio-addons/commit/3e421c66210efb77b33d7e64c66aeb9bca4fb28a))
- Update index.js ([`4ed7fce3`](https://github.com/FaserF/hassio-addons/commit/4ed7fce3bae3da13f9badb048231d72d35f9af79))
- Update index.js ([`ceb4a4be`](https://github.com/FaserF/hassio-addons/commit/ceb4a4bec950eccbcc6409c0cd4948c14fd52e87))
- Update run ([`29120e88`](https://github.com/FaserF/hassio-addons/commit/29120e88fb5435f5720b6f10f9363f067dbe1ebe))
- Update index.js ([`5defdc3a`](https://github.com/FaserF/hassio-addons/commit/5defdc3ab75697af0d7c9f7e7a0106e8ccdf3f42))
- Update index.js ([`a8ccb343`](https://github.com/FaserF/hassio-addons/commit/a8ccb3434c6fac8355a8180e3b2742fa1f6ddfa0))
- ⬆️ Update dependency pino to v10.3.0 [skip-tests] (#603) [skip-tests] ([`4fc9249f`](https://github.com/FaserF/hassio-addons/commit/4fc9249f729277273dafa3fb7887b4fe3400384d))

### 🚀 Other

- docs improvements ([`07edbf9d`](https://github.com/FaserF/hassio-addons/commit/07edbf9d0bdef70ebb18c3b29ba78ffaf219c2bd))
- fixed connection issues ([`7ce4cf49`](https://github.com/FaserF/hassio-addons/commit/7ce4cf49977e46229125b2a76bab191921f84ef6))
- new option: mask_sensitive_data ([`157f095e`](https://github.com/FaserF/hassio-addons/commit/157f095e3d7bcd393b0d101d9819cf75145d6ef9))
- connection send fixes ([`933d41bd`](https://github.com/FaserF/hassio-addons/commit/933d41bd02e80f066bd95aad6af83a81dfd4bff9))
- startup fix ([`cf4e6904`](https://github.com/FaserF/hassio-addons/commit/cf4e6904aaabe494d9718ddd871c88130095b5bb))
- typo fix ([`807551e3`](https://github.com/FaserF/hassio-addons/commit/807551e3c2fbacc0c0ec76ea98b73d3642a2cf02))
- timeout fix ([`b81a1c1a`](https://github.com/FaserF/hassio-addons/commit/b81a1c1a759daefa37790a171f368d512561eee4))
- connection fixes ([`29a26eac`](https://github.com/FaserF/hassio-addons/commit/29a26eacaa35717f8172777cdf897b3db0bc5e51))
- connection fixes ([`bf3961d2`](https://github.com/FaserF/hassio-addons/commit/bf3961d2d14c1a32990c5ebca8b8b9dbeea92704))
- fixed timeout to integration ([`ec14b525`](https://github.com/FaserF/hassio-addons/commit/ec14b525a820cb8be7cb5497eadb2a8241b793ff))
- timeout improvements ([`782c89b3`](https://github.com/FaserF/hassio-addons/commit/782c89b38a9ae261ce2979b4847ab2cbb9fd44c6))
- add timeout ([`c99fcf6d`](https://github.com/FaserF/hassio-addons/commit/c99fcf6df81aa0bfecbca5112bb4aa2789151c96))
- api fixes ([`3f536a7c`](https://github.com/FaserF/hassio-addons/commit/3f536a7ce4278f18c0f75897d1134f249291fb00))
- fixed reset option ([`a531e6e9`](https://github.com/FaserF/hassio-addons/commit/a531e6e984b252310e3840e9f3790cf10164b28a))
- docs improvements ([`08550881`](https://github.com/FaserF/hassio-addons/commit/08550881a52ec8ecef4caf4dec8d9ee33cca40c6))

### 📌 Release Note

- First fully functional and stable version

## 0.5.3 (2026-01-21)

### 📦 Dependencies

- ⬆️ Update dependency pino to v10.2.1 [skip-tests] ([`6ab7f202`](https://github.com/FaserF/hassio-addons/commit/6ab7f202fa17ec2f98c8432ea62f89950315c32d))
- ⬆️ Update dependency pino to v10.2.0 [skip-tests] (#587) [skip-tests] ([`2ecca7d8`](https://github.com/FaserF/hassio-addons/commit/2ecca7d849914e77a067ad71322e18bf8b0697d7))

### 🚀 Other

- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

## 0.5.2 (2026-01-19)

### 📦 Dependencies

- ⬆️ Update dependency pino to v10.2.1 [skip-tests] ([`6ab7f202`](https://github.com/FaserF/hassio-addons/commit/6ab7f202fa17ec2f98c8432ea62f89950315c32d))
- ⬆️ Update dependency pino to v10.2.0 [skip-tests] (#587) [skip-tests] ([`2ecca7d8`](https://github.com/FaserF/hassio-addons/commit/2ecca7d849914e77a067ad71322e18bf8b0697d7))

### 🚀 Other

- standardized log level handling between Apps ([`cf4bc264`](https://github.com/FaserF/hassio-addons/commit/cf4bc264edca7956fb4ae13ae76b22c8c5afafac))
- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 0.5.1 (2026-01-14)

### 📦 Dependencies

- Update config.yaml ([`84b34d5d`](https://github.com/FaserF/hassio-addons/commit/84b34d5db8f6f9c6f73e4bbe2adabd63e4cdd5ba))
- ⬆️ Update dependency pino to v10.1.1 [skip-tests] ([`dd003e4c`](https://github.com/FaserF/hassio-addons/commit/dd003e4cb760e9e838268a24b7037aaeaba016a5))

### 🚀 Other

- fixed logo in Homeassistant App UI ([`f053f7b0`](https://github.com/FaserF/hassio-addons/commit/f053f7b0b0c43df32e122ba054ba6118379ab959))
- small fixes & improvements ([`ce7a62e4`](https://github.com/FaserF/hassio-addons/commit/ce7a62e43eb50c87458588df6581b8ed3a741c9d))
- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))
- small fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

## 0.5.0 (2026-01-11)

### 🎨 Style

### ✨ Features

- New/improved log level option ([`73d8e254`](https://github.com/FaserF/hassio-addons/commit/73d8e254b10e01aaffc474d22192d2b8deea4c79))

### 🚀 Other

- more CI fixes & App db reset improvements ([`fc27cc3b`](https://github.com/FaserF/hassio-addons/commit/fc27cc3bee4a9a34fd573f38e870ff921b3f7d3d))

### 📌 Release Note

- new db reset option & log level improved/added

## 0.4.4 (2026-01-10)

### 📦 Dependencies

- Update config.yaml with new log level options ([`84b34d5d`](https://github.com/FaserF/hassio-addons/commit/84b34d5db8f6f9c6f73e4bbe2adabd63e4cdd5ba))

### 🎨 Style

### 🚀 Other

- General background fixes ([`60c5ddf4`](https://github.com/FaserF/hassio-addons/commit/60c5ddf4fede8242031082aa8e7fa0d057c0087f))

### 📌 Release Note

- general background fixes and stability improvements

## 0.4.3 (2026-01-10)

### 📦 Dependencies

- ⬆️ Update dependency pino to v10.1.1 [skip-tests] ([`dd003e4c`](https://github.com/FaserF/hassio-addons/commit/dd003e4cb760e9e838268a24b7037aaeaba016a5))

### 🎨 Style

### 📌 Release Note

- general App improvements & startup fixes

## 0.4.2 (2026-01-09)

### 📦 Dependencies

### 📌 Release Note

- bug fixes and startup improvements

## 0.4.1 (2026-01-09)

### 🎨 Style

### 📌 Release Note

- General App structure improvements and startup bug fixes

## 0.4.0 (2026-01-06)

### 📦 Dependencies

- Update run.sh ([`b3fc648`](https://github.com/FaserF/hassio-addons/commit/b3fc648923c63183c25fd720abd47c88112bc5b3))

### 📌 Release Note

- Manual release via Orchestrator

## 0.3.0 (2026-01-03)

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

- 📝 release(apache2-minimal): update changelog [skip-tests] ([`476e2f5`](https://github.com/FaserF/hassio-addons/commit/476e2f5ff7c65d67eb19d251f2d3fa778cc15f2f))

### 📋 Major Release - Changes

- **Bug Reports**: If you encounter any new issues, please report them on GitHub as usual. Your feedback helps us improve the Apps. (Manual)
- **Unsupported Branch**: A new `unsupported` branch has been created for Apps that no longer receive direct manual support. These Apps are still maintained but may have limited support compared to the main Apps. (Manual)
- **Edge Branch (Beta)**: A new `edge` branch is now available for those who want to test the latest features and improvements before they are released to the stable channel. (Manual)

### 📌 Release Note

- Manual release via Orchestrator

## 0.2.0

- 🛠️ **Fix**: Ingress Dashboard now works correctly (trailing slash URL fix)
- 🛠️ **Fix**: Browser fingerprint consistency (macOS/Chrome)
- ⬆️ **Upgrade**: Baileys to 6.7.21 (latest v6)
- ✨ **New**: Debug logging in browser console for Ingress fetch calls

## 0.1.0

- ✨ **New**: Secured API with Token Authentication (Ingress & Integration)
- ✨ **New**: Ingress Dashboard with Status, API Token and Live QR Code
- ✨ **New**: Smart Discovery (Auto-detects App Hostname)
- ✨ **New**: Reset Session option in Integration
- 🛠️ **Fix**: Ingress Compatibility (Wildcard Routing, Relative Paths)
- 🛠️ **Fix**: Build & Startup Issues (Node 24, S6 Overlay)

## 0.0.2

- Upgrade to Node.js 24 (Alpine Edge)
- Convert backend to ESM (ES Modules)
- Full S6 Service Supervision (Platinum Standard)
- Change default port to 8066
- Fix Translation Errors
- Add Icons

## 0.0.1

- Initial Release (Baileys Backend)
