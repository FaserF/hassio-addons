# Connection Management, Auth & Configuration

Back to [API Index](../../API.md).

## Authentication

All API requests (except `/health`) **MUST** include the `X-Auth-Token` header.

- The token is automatically generated on first run.
- You can view and copy the token from the App Dashboard (Web UI).

> [!WARNING]
> **Reliability Note**: Interactive messages (Buttons/Lists) are currently unstable due to WhatsApp (Meta) restrictions on unofficial libraries. They may not show up on all devices. Polls are recommended as a more stable alternative.

## Endpoints

### 1. Connection Management

#### `POST /session/start`

Initiates a new session. If not connected, it starts the QR code generation process.

**Response:**

```json
{ "status": "starting", "message": "Session init started" }
```

#### `GET /status`

Returns connection status, Baileys library version, and release channel (`stable`, `rc`, `prerelease`, or `unknown`).

**Response:**

```json
{
  "connected": true,
  "connecting": false,
  "session_id": "default",
  "version": "7.0.0",
  "baileys_channel": "stable"
}
```

#### `GET /stats`

Returns message counters, process `uptime` (seconds), `last_update` timestamp, `version`, and `baileys_channel` for the Home Assistant integration.

**Response:**

```json
{
  "connected": true,
  "version": "7.0.0",
  "baileys_channel": "stable",
  "uptime": 3600,
  "last_update": 1796140000000,
  "sent": 10,
  "received": 25,
  "failed": 0
}
```

#### `GET /qr`

Returns the current QR code as a Data URL image string if scanning is required.

**Response:**

```json
{
  "status": "scanning",
  "qr": "data:image/png;base64,..."
}
```

#### `DELETE /session`

Logs out and deletes the current session data. Useful for resetting connection errors.

**Response:**

```json
{ "status": "success", "message": "Session deleted and logged out" }
```

### ⚙️ Configuration

```yaml
log_level: info
mark_online: false
mask_sensitive_data: false
media_folder: ''
reset_session: false
send_message_timeout: 25000
ui_auth_enabled: false
ui_auth_password: ''
webhook_enabled: false
webhook_token: ''
webhook_url: ''
welcome_message_enabled: false
admin_notifications_enabled: true
admin_numbers: '491701234567, 491707654321'
```

### 🗝️ Admin Security & Notifications

To use `ha-app-*` control commands, add your phone number to `admin_numbers`. Numbers are automatically normalized (handling `+`, `0`, and spaces).

**Key Features:**

- **Automated Alerts**: If `admin_notifications_enabled` is on, admins receive proactive messages about WhatsApp disconnection/reconnection, HA Core restarts, and successful updates (detecting Core version changes).
- **First-Contact Greeting**: If `welcome_message_enabled` is on, users receive a greeting identifying their role (Admin/Standard) on their first message.
- **Access Control**: Unauthorized users receive a one-time "Permission Denied" warning.
