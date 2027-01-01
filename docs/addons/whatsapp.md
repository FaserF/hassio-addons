---
title: 'WhatsApp Gateway'
description: 'Home Assistant WhatsApp App (Baileys/Node.js).'
---

# WhatsApp Gateway

> Home Assistant WhatsApp App (Baileys/Node.js).

[Store Page](https://faserf.github.io/hassio-addons/store/whatsapp/) | [YAML Configurator](/hassio-addons/demo/?addon=whatsapp) | [Install in Home Assistant](https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_whatsapp) | [Issues](https://github.com/FaserF/hassio-addons/issues?q=whatsapp) | [Source](https://github.com/FaserF/hassio-addons/tree/master/whatsapp)

<!-- companion:start -->

> **Paired Integration (Auto-installed companion):** [`FaserF/ha-whatsapp`](https://faserf.github.io/ha-whatsapp/) (domain `whatsapp`) — [Docs](https://faserf.github.io/ha-whatsapp/) · [Issues](https://github.com/FaserF/ha-whatsapp/issues) · [Repository](https://github.com/FaserF/ha-whatsapp) <!-- eco:keep --> · Auto-installed on startup.

<!-- companion:end -->

## Overview & Runtime Metadata

| Property            | Value                                 |
| :------------------ | :------------------------------------ |
| **Slug**            | `whatsapp`                            |
| **Directory**       | `whatsapp`                            |
| **Version**         | `2.3.3`                               |
| **Category**        | Messaging & Sync                      |
| **Stage**           | `stable`                              |
| **Architectures**   | `aarch64`, `amd64`                    |
| **Ingress**         | Yes (port `8066`)                     |
| **Startup / Init**  | `services` / `false`                  |
| **Host Network**    | `false`                               |
| **Mounted Folders** | `homeassistant_config:rw`, `media:rw` |

## Exposed Ports

| Container Port | Default Host Port | Description  |
| :------------- | :---------------- | :----------- |
| `8066/tcp`     | `8066`            | Service port |

## Configuration Options & Schema

Configure interactively in the [App Store YAML Configurator](/hassio-addons/demo/?addon=whatsapp).

| Option                               | Type                                                       | Default                         | Description                                                                                                                                                                       |
| :----------------------------------- | :--------------------------------------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log_level`                          | `list(trace\|debug\|info\|notice\|warning\|error\|fatal)?` | `info`                          | Controls the verbosity of the logs.                                                                                                                                               |
| `ui_auth_mode`                       | `list(disabled\|password\|oidc\|oauth2_proxy\|both)`       | `oidc`                          | Select a single Web UI protection method: oidc (default, native SSO), password (admin + UI Password), oauth2_proxy (external proxy headers), both (OIDC + Password), or disabled. |
| `ui_auth_password`                   | `password?`                                                | `(secret)`                      | Password for the Web UI when UI Authentication Mode is 'password' or 'both' (Username is always 'admin').                                                                         |
| `oidc_force_sso`                     | `bool?`                                                    | `false`                         | Used when UI Authentication Mode is 'oidc' or 'both'. Redirect unauthenticated users directly to the OIDC provider (?local=1 for break-glass password login).                     |
| `oidc_provider_name`                 | `str?`                                                     | `SSO via OIDC`                  | Display label on the SSO login button.                                                                                                                                            |
| `oidc_issuer_url`                    | `str?`                                                     | `""`                            | Base issuer URL of your OIDC provider (e.g., <https://ha.example.com/oidc>).                                                                                                      |
| `oidc_client_id`                     | `str?`                                                     | `""`                            | Client ID registered in your OIDC provider.                                                                                                                                       |
| `oidc_client_secret`                 | `password?`                                                | `(secret)`                      | Optional confidential client secret (leave empty for public PKCE clients).                                                                                                        |
| `oidc_redirect_uri`                  | `str?`                                                     | `""`                            | Optional explicit callback URL (defaults to &lt;origin&gt;/api/auth/oidc/callback).                                                                                               |
| `oidc_scopes`                        | `str?`                                                     | `openid profile email groups`   | Space-separated OIDC scopes (default openid profile email groups).                                                                                                                |
| `oidc_allowed_emails`                | `[str]`                                                    | `[]`                            | Optional list of allowed user email addresses (empty allows all authenticated users).                                                                                             |
| `oidc_allowed_groups`                | `[str]`                                                    | `[]`                            | Optional list of allowed OIDC groups (empty allows all authenticated users).                                                                                                      |
| `oidc_admin_groups`                  | `[str]`                                                    | `["owner","admin"]`             | OIDC groups granted Super Admin permissions (default owner, admin; empty grants all OIDC users).                                                                                  |
| `oauth2_proxy_url`                   | `url?`                                                     | `http://127.0.0.1:4180`         | Internal URL of the OAuth2 Proxy instance (only used when UI Authentication Mode is 'oauth2_proxy').                                                                              |
| `oauth2_proxy_bypass_paths`          | `str?`                                                     | `/api/webhook,/webhook,/health` | Comma-separated paths bypassed by OAuth2 Proxy (only used when UI Authentication Mode is 'oauth2_proxy').                                                                         |
| `reset_session`                      | `bool`                                                     | `false`                         | ⚠️ DANGER: Enabling this will delete your WhatsApp session data on the next startup. The toggle will automatically disable itself after reset.                                    |
| `send_message_timeout`               | `int`                                                      | `25000`                         | Time in milliseconds to wait for a WhatsApp acknowledgement before timing out (Default: 25000).                                                                                   |
| `keep_alive_interval`                | `int`                                                      | `30000`                         | How often (in ms) to check the connection to detect stale connections (Default: 30000).                                                                                           |
| `mask_sensitive_data`                | `bool`                                                     | `false`                         | If enabled, phone numbers in logs will be partially hidden (e.g. 4917*****123). Useful when sharing logs.                                                                         |
| `webhook_enabled`                    | `bool`                                                     | `false`                         | If enabled, incoming WhatsApp messages will be forwarded to the specified Webhook URL.                                                                                            |
| `webhook_url`                        | `str?`                                                     | `""`                            | The destination URL for forwarded messages (e.g. your Rocket.Chat app endpoint).                                                                                                  |
| `webhook_token`                      | `str?`                                                     | `""`                            | A secret token sent with the webhook request (X-Webhook-Token header) to secure the communication.                                                                                |
| `mark_online`                        | `bool`                                                     | `false`                         | Whether to mark the bot as online in WhatsApp.                                                                                                                                    |
| `sync_full_history`                  | `bool`                                                     | `false`                         | Controls whether to synchronize full WhatsApp message history during initial device pairing (disabled by default).                                                                |
| `media_folder`                       | `str?`                                                     | `""`                            | Path to a public folder (e.g. /media/whatsapp) to save received media. If set, automatic cleanup is DISABLED.                                                                     |
| `incoming_media_chats`               | `str?`                                                     | `""`                            | Exact chat IDs, comma-separated. Empty allows all chats.                                                                                                                          |
| `incoming_media_types`               | `str?`                                                     | `""`                            | Comma-separated MIME types, e.g. application/pdf. Empty allows all types.                                                                                                         |
| `incoming_media_ttl_minutes`         | `int(0,10080)?`                                            | `0`                             | 0 keeps normal storage. 1–10080 enables protected temporary files and deletion after processing.                                                                                  |
| `admin_numbers`                      | `str?`                                                     | `""`                            | A comma-separated list of phone numbers (with country code, e.g. 491701234567) that should receive admin notifications.                                                           |
| `welcome_message_enabled`            | `bool`                                                     | `false`                         | Whether to send a one-time welcome message to users who message the bot for the first time.                                                                                       |
| `admin_notifications_enabled`        | `bool`                                                     | `true`                          | If enabled, the bot will send connection status and failure notifications to the listed admin numbers.                                                                            |
| `message_send_interval`              | `int`                                                      | `1000`                          | Delay in milliseconds between sending consecutive messages to avoid rate limits (Default: 1000).                                                                                  |
| `group_fetch_interval`               | `int`                                                      | `300000`                        | Interval in milliseconds between refreshing group metadata (Default: 300000 / 5 minutes).                                                                                         |
| `group_fetch_cooldown_on_error`      | `int`                                                      | `60000`                         | Cooldown period in milliseconds after a generic group fetch error before retrying (Default: 60000).                                                                               |
| `group_fetch_cooldown_on_rate_limit` | `int`                                                      | `900000`                        | Cooldown period in milliseconds after hitting a WhatsApp rate limit for group fetches (Default: 900000 / 15 minutes).                                                             |
| `reject_unauthorized`                | `bool`                                                     | `true`                          | Whether to reject self-signed or unauthorized certificates when fetching media URLs or calling APIs (Disable to allow self-signed certificates).                                  |
| `auto_install_integration`           | `bool`                                                     | `true`                          | Automatically installs and updates the Home Assistant WhatsApp integration in custom_components.                                                                                  |
| `github_token`                       | `str?`                                                     | `""`                            | Personal Access Token to increase GitHub API rate limits during update checks.                                                                                                    |

## Documentation

> [!TIP]
> **Rocket.Chat & Webhook Support**: Did you know? You can bridge WhatsApp to **Rocket.Chat** or use **Webhooks** for custom integrations. See the **[Rocket.Chat Guide](https://faserf.github.io/ha-whatsapp/docs/rocketchat/)** and **[Webhook Guide](https://faserf.github.io/ha-whatsapp/docs/webhooks/)** for more.

---

Home Assistant WhatsApp Backend (Baileys/Node.js)

> [!WARNING]
> **Legal Disclaimer**
>
> This project is **not** affiliated with WhatsApp or Meta. Using automated messaging on a WhatsApp account may lead to its permanent ban. The developers assume no responsibility for any such damage.
>
> Official WhatsApp Policy: **[WhatsApp Terms of Service](https://www.whatsapp.com/legal/terms-of-service/)**

## Architecture

This app is a "bridge". It does **not** communicate with Home Assistant directly via the Event Bus. Instead, it acts as a server that the **WhatsApp Custom Component** connects to.

**Flow:**
`Home Assistant` -> `WhatsApp Integration` -> `HTTP (Port 8066)` -> `This App` -> `Baileys (Node.js)` -> `WhatsApp Web`

## 🔒 Security & Public Access

Requires Home Assistant 2024.12+ (or newer) to expose ports via the App configuration.

If you plan to use **Webhooks** or the **Rocket.Chat integration**, you may need to expose **Port 8066** to the internet (or at least to your Rocket.Chat instance).

> [!CAUTION]
> **Risk of Unauthorized Access**
> Exposing Port 8066 publicly makes the Web UI (containing your API Token and Logs) accessible to anyone.
>
> You **MUST** enable **UI Authentication** if you expose this port!

To enable password protection or native OIDC SSO for the Web UI:

1. Set `ui_auth_enabled` to `true` and set a strong `ui_auth_password` (username: `admin`), **or** enable native OIDC SSO (`oidc_enabled: true`).
2. When using Home Assistant as your identity provider via **[Home Assistant OIDC Provider (`hass-oidc-server`)](https://github.com/ganhammar/hass-oidc-server)** (or **[FaserF/hass-oidc-server](https://github.com/FaserF/hass-oidc-server)**), register `<your-url>/api/auth/oidc/callback` as redirect URI and set `oidc_issuer_url` to `https://<your-ha-domain>/oidc`.
3. Set `oidc_force_sso: true` to automatically redirect unauthenticated browsers to your OIDC provider (use `/login?local=1` for break-glass OTP/password login). API requests (`X-Auth-Token`), webhooks, and Home Assistant Ingress remain unaffected.

## 🚀 Getting Started with Automations

Once the App and integration are configured, check out the following resources to start building:

- [Installation](https://faserf.github.io/ha-whatsapp/docs/installation/)
- [Automations](https://faserf.github.io/ha-whatsapp/docs/automations/)
- [Rocket.Chat Integration](https://faserf.github.io/ha-whatsapp/docs/rocketchat/)
- [API Reference](https://faserf.github.io/ha-whatsapp/docs/services/)

### Reacting to Polls (Poll Updates)

When a user votes on a poll, a `whatsapp_message_received` event of type `poll_update` is fired.

Here is a working Home Assistant automation example to react to poll votes:

```yaml
alias: Pizza Poll Handler
trigger:
  - platform: event
    event_type: whatsapp_message_received
    event_data:
      type: poll_update
condition:
  - condition: template
    value_template: "{{ 'Pizza' in trigger.event.data.vote }}"
action:
  - action: whatsapp.send_message
    data:
      target: '{{ trigger.event.data.from }}'
      message: 'Great choice! 🍕'
```

> [!IMPORTANT]
>
> - **Filter by type**: Use the `type: 'poll_update'` trigger filter to match poll votes.
> - **Vote List**: `trigger.event.data.vote` is a **list** of selected option names.
> - **Decryption requirement**: Poll vote decryption only works if the addon has the original poll in its store (either the bot sent the poll, or the poll was received while the bot was online).

### Reacting to Emoji Reactions

When someone reacts to a message, a `whatsapp_message_received` event of type `reaction` is fired. This works for reactions to messages sent by Home Assistant too, so a reaction can be used as a quick reply.

When the garage has been open for 10 minutes, this automation sends a message and closes the garage if someone reacts with 👍. `whatsapp.send_message` returns the ID of the sent message, which is matched against `reacted_message_id`:

```yaml
alias: Garage Close Confirmation
mode: single
trigger:
  - platform: state
    entity_id: cover.garage_door
    to: 'open'
    for: '00:10:00'
action:
  - action: whatsapp.send_message
    data:
      target: '49171234567'
      message: 'The garage is still open. React with 👍 to close it.'
    response_variable: sent
  - wait_for_trigger:
      - platform: event
        event_type: whatsapp_message_received
        event_data:
          type: reaction
          reacted_message_id: '{{ sent.message_id }}'
    timeout: '00:30:00'
    continue_on_timeout: false
  - condition: template
    value_template: "{{ wait.trigger.event.data.reaction == '👍' }}"
  - action: cover.close_cover
    target:
      entity_id: cover.garage_door
```

> [!IMPORTANT]
>
> - **Fields**: `reaction` is the emoji, `reacted_message_id` is the ID of the message that was reacted to, and `sender` / `sender_number` identify who reacted. `id` is the ID of the reaction itself.
> - **Removed reactions**: When a reaction is removed, the event is fired with an empty `reaction`.
> - **Own reactions**: Reactions made from the linked account itself are fired as `whatsapp_message_sent`. With **Allow Self-Messages** enabled in the integration they also fire `whatsapp_message_received`, with `sender` set to `me`.
> - **Sender number**: If the sender's phone number cannot be resolved (WhatsApp LID), `sender` stays an `@lid` JID.
> - **Whitelist**: If a whitelist is configured in the integration, reactions from chats that aren't on it are dropped, like any other incoming message. This also applies to your own reactions with **Allow Self-Messages** enabled.

## 🛡️ WhatsApp Group Moderation & Defender Engine

The WhatsApp Addon incorporates a full-featured group moderation, defender, and command engine.

### Key Capabilities

- **Disabled by Default**: The moderation engine is globally disabled by default. Enable it per-group or globally via the Addon Web UI.
- **Group Rules & Agreement**: Define rules, automatically present rules on member joins (`!setrules`, `!rules <question>` AI interpretation).
- **Greetings, Goodbyes & Welcome Captcha**: Customizable welcome/goodbye templates (`!setwelcome`, `!setgoodbye`, `!welcome`, `!goodbye`), placeholders (`{mention}`, `{name}`, `{pushname}`, `{group}`, `{subject}`, `{title}`, `{count}`, `{members}`, `{rules}`, `{date}`, `{time}`), verification captchas (button/math/code), delivery target (group vs. private DM chat), and automated farewell messages with detailed kick/leave reasons (voluntary leave, captcha timeout, group ban, federation ban, warning threshold, admin removal).
- **Captcha Verification Dashboard & DM Resolution**: Web UI Overview panel to view pending/verified users per group and manually toggle verification status. Full support for solving captchas via Private Chat (DM) with automatic confirmation and group notifications.
- **Configurable User Addressing**: Configurable name resolution order (`Contact Name > Pushname > Phone Number`, `Pushname > Contact Name > Phone Number`, or `Phone Number Only`) and fallback preferences (`Phone Number` vs `@User`).
- **Custom Command Handler Modes**: Define custom group commands (`!wifi`, `!faq`, etc.) with 5 flexible execution modes:
  - 🤖 **Auto Reply**: Bot sends an automated text response with Markdown formatting.
  - ⚡ **Home Assistant Automation Trigger**: Calls `POST /api/services/automation/trigger` with HA Base URL, Long-Lived Token, and Automation ID. Returns execution status `{ha_status}` and API payload `{ha_response}` in chat.
  - 🌐 **Web API Query**: Fetches JSON from any public or private Web API (e.g. GitHub Releases, Weather, Currency) and extracts target properties via dot-notated JSON Path (e.g. `tag_name`, `data.version`), providing `{api_result}` as a template variable.
  - 🏠 **HA / Webhook (Silent)**: Event is forwarded to Home Assistant/Webhooks with no auto-reply (appears in `!help`).
  - 🔗 **Alias**: Redirects execution to any built-in or custom command target.
- **Speech-to-Text (STT) Auto-Transcription**: Cloud Speech-to-Text engine for incoming voice notes and audio messages (`stt_enabled: true/false`). Powered by Google Gemini 1.5 Multimodal Audio or OpenAI Whisper API (requires API key in Moderation settings). Quotes original audio message with multi-language (DE/EN/IT) transcription and automated diagnostic error feedback.
- **Warnings System**: Configurable warning thresholds, warn decay (`decay_hours`), and automated penalties (`!warn`, `!unwarn`, `!warns`).
- **Granular Content Locks**: Toggle content locks per group for images, videos, audio, documents, stickers, URLs/links, group invite links, polls, contact cards, location shares, forwarded messages, and RTL text (`!lock`, `!unlock`, `!locks`, `!locktypes`).

> Full documentation: [Store Page](https://faserf.github.io/hassio-addons/store/whatsapp/)

## Recent Changelog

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

> Full changelog: [whatsapp/CHANGELOG.md](https://github.com/FaserF/hassio-addons/blob/master/whatsapp/CHANGELOG.md)
