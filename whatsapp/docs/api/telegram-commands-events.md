# Telegram Bridge, Native Commands, Events & Moderation

Back to [API Index](../../API.md).

### 3.5 Telegram Bridge

#### `GET /api/telegram/config` & `POST /api/telegram/config`

Get or update the global Telegram Bridge configuration.
Payload: `{ "enabled": true, "syncReads": true, "syncTyping": true, ... }`

#### `GET /api/telegram/bots` & `POST /api/telegram/bots`

List all configured Telegram bots or add a new one.
Payload: `{ "token": "123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11" }`

#### `DELETE /api/telegram/bots/:id`

Delete a specific Telegram bot from the configuration by its bot ID (e.g., bot numeric ID).

#### `GET /api/telegram/bots/:id/audit`

Run an audit on the Telegram bot to check for missing permissions or configuration issues.

#### `POST /api/telegram/bots/:id/fix`

Attempt to automatically fix issues found during the audit (e.g., set webhook, commands).

### 4. Native Commands

The App supports several commands sent via WhatsApp messages directly to the bot.

#### Public Commands

Available to anyone:

- **`ha-app-ping`**: Returns "Pong! 🏓" (useful for checking connection).
- **`ha-app-getid`**: Returns the current Chat ID (useful for finding Group IDs).
- **`ha-app-sponsor`**: Show support links for the project.
- **`ha-app-status`**: Comprehensive system status report (Includes HA Core & OS versions).

#### Admin Commands (Protected)

Requires the sender's number to be in the `admin_numbers` whitelist.

- **`ha-app-help`**: Lists all available commands and examples.
- **`ha-app-errors`** (or `ha-app-issues`): Show filtered errors, warnings, and system health status.
- **`ha-app-welcome`**: Manually trigger the role-aware welcome message.
- **`ha-app-diagnose`** (or `ha-app-diag`): Run full message type diagnostic.
- **`ha-app-logs`**: Retrieves the latest 10 connection events.
- **`ha-app-restart`**: Gracefully restarts the WhatsApp connection.
- **`ha-app-stats`**: View message statistics.

> [!IMPORTANT]
> Non-admin users attempting to use protected `ha-app-*` commands will receive a single "Permission Denied" warning.

### 5. Events & Logs

#### `GET /events`

Polling endpoint for the integration. Returns a list of received messages and clears the queue.

**Response:**

```json
[
  {
    "key": { "remoteJid": "...", "id": "..." },
    "message": { "conversation": "Hello" }
  }
]
```

Incoming emoji reactions are queued as events of type `reaction`. An empty `reaction` means the reaction was removed.

```json
{
  "id": "3EB0C431C26A1916E07E",
  "type": "reaction",
  "reaction": "👍",
  "reacted_message_id": "3EB0B4307F18A95AA1C2",
  "sender": "491234567890@s.whatsapp.net",
  "sender_number": "491234567890",
  "from": "491234567890@s.whatsapp.net",
  "is_group": false,
  "from_me": false
}
```

#### `GET /logs`

Returns the recent internal connection logs (used by dashboard).

**Response:**

```json
[{ "timestamp": "10:00:00 AM", "msg": "Connected", "type": "success" }]
```

#### `GET /health`

Healthcheck endpoint for Docker/Supervisor. No auth required.

**Response:**

```json
{ "status": "ok", "service": "whatsapp-addon" }
```

---

### 🛡️ Moderation Endpoints

#### `GET /api/moderation/config`

Fetches global and group moderation configuration.

#### `POST /api/moderation/config`

Updates global moderation settings or specific group configuration.

#### `POST /api/moderation/groups/:groupId/enable`

Enables moderation engine for target group.

#### `POST /api/moderation/groups/:groupId/disable`

Disables moderation engine for target group.

#### `POST /api/moderation/groups/:groupId/warn`

Issues a warning to a user in group.

#### `DELETE /api/moderation/groups/:groupId/warn/:userId`

Clears active warnings for user.

#### `POST /api/moderation/groups/:groupId/export`

Exports group configuration as JSON format.

#### `POST /api/moderation/groups/:groupId/import`

Imports group moderation JSON configuration.
