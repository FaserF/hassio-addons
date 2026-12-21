# Messaging, Interaction, Groups & Channels

Back to [API Index](../../API.md).

### 2. Messaging

#### `POST /send_message`

Sends a basic text message.

**Payload:**

```json
{
  "number": "1234567890",
  "message": "Hello World"
}
```

**Mentions:** write `@<number>` in the text and the member gets a real mention (highlighted name + notification).
You can also pass an optional `mentions` array (numbers or JIDs, e.g. `...@lid`) if the number shouldn't appear in the text:

```json
{
  "number": "120363000000000000@g.us",
  "message": "@491701234567 can you take care of this?"
}
```

#### `POST /send_image`

Sends an image from a public URL.

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/image.png",
  "caption": "Check this out!"
}
```

#### `POST /send_poll`

Sends a poll.

**Payload:**

```json
{
  "number": "1234567890",
  "question": "Pizza or Burger?",
  "options": ["Pizza", "Burger", "Both"],
  "selectableCount": 1
}
```

- **selectableCount**: Set to `1` for single-choice polls, or `0` for multi-choice polls.

#### `POST /send_location`

Sends a location pin.

**Payload:**

```json
{
  "number": "1234567890",
  "latitude": 51.5074,
  "longitude": -0.1278,
  "title": "London",
  "description": "Capital of England"
}
```

#### `POST /send_buttons`

Sends a message with interactive buttons.
_Note: Button support varies by device and WhatsApp version._

**Payload:**

```json
{
  "number": "1234567890",
  "message": "Choose an option",
  "footer": "Select one",
  "buttons": [
    {
      "buttonId": "id1",
      "displayText": "Button 1"
    },
    {
      "buttonId": "id2",
      "displayText": "Button 2"
    }
  ]
}
```

#### `POST /send_document`

Sends a document (PDF, Zip, Doc, etc.).

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/file.pdf",
  "fileName": "document.pdf",
  "caption": "Here is the document you requested"
}
```

#### `POST /send_video`

Sends a video file. Set `gifPlayback: true` for looping GIF playback.

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/video.mp4",
  "caption": "Watch this!",
  "gifPlayback": true,
  "seconds": 12
}
```

#### `POST /send_sticker`

Sends a WebP sticker image.

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/sticker.webp"
}
```

#### `POST /send_gif`

Sends a looping GIF / video animation.

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/animation.mp4",
  "caption": "Funny reaction"
}
```

#### `POST /send_audio`

Sends an audio file or voice note.

**Payload:**

```json
{
  "number": "1234567890",
  "url": "https://example.com/audio.mp3",
  "ptt": true,
  "seconds": 30
}
```

**Note:** `ptt: true` sends it as a voice note (waveform), `false` sends it as a normal audio file.

#### `POST /revoke_message`

Revokes (deletes) a sent message for everyone.

**Payload:**

```json
{
  "number": "1234567890",
  "message_id": "BAE5CCF5A..."
}
```

#### `POST /edit_message`

Edits the text of a sent message.

**Payload:**

```json
{
  "number": "1234567890",
  "message_id": "BAE5CCF5A...",
  "new_content": "Corrected text"
}
```

#### `POST /send_reaction`

Reacts to a specific message.

**Payload:**

```json
{
  "number": "1234567890",
  "reaction": "👍",
  "messageId": "MESSAGE_ID_HERE"
}
```

### 3. Interaction

#### `POST /set_presence`

Sets the chat presence/status.

**Payload:**

```json
{
  "number": "1234567890",
  "presence": "composing"
}
```

**Values:** `composing`, `recording`, `paused`, `available`

#### `POST /settings/webhook`

Update webhook configuration dynamically (persisted to disk).

**Payload:**

```json
{
  "url": "http://homeassistant:8123/api/webhook/...",
  "enabled": true,
  "token": "optional-secret-token"
}
```

#### `POST /send_list`

Sends an interactive List Message (Action Menu).

**Payload:**

```json
{
  "number": "1234567890",
  "title": "Menu Title",
  "text": "Menu Body Text",
  "button_text": "Click View",
  "sections": [
    {
      "title": "Section 1",
      "rows": [
        {
          "title": "Row Title",
          "description": "Row Description",
          "id": "rowId1"
        },
        {
          "title": "Option 2",
          "id": "opt2",
          "description": "Subtext"
        }
      ]
    }
  ]
}
```

#### `POST /send_contact`

Sends a VCard contact.

**Payload:**

```json
{
  "number": "1234567890",
  "contact_name": "Home Assistant",
  "contact_number": "1234567890"
}
```

### 3.1 Group Management

#### `POST /groups/create`

Creates a new WhatsApp group.
Payload: `{ "subject": "Family Chat", "participants": ["491701234567"] }`

#### `GET /groups/info` / `POST /groups/info`

Fetches group metadata (subject, owner, participants, settings).
Payload: `{ "number": "120363040000000000@g.us" }`

#### `POST /groups/participants/add` | `remove` | `promote` | `demote`

Manage group participants.
Payload: `{ "number": "120363040000000000@g.us", "participants": ["491701234567"] }`

#### `POST /groups/leave`

Leaves a group.
Payload: `{ "number": "120363040000000000@g.us" }`

#### `POST /groups/subject` & `POST /groups/description`

Updates group subject or description.
Payload: `{ "number": "120363040000000000@g.us", "subject": "New Name" }`

#### `POST /groups/settings`

Updates group settings (`announce` mode and `locked` info mode).
Payload: `{ "number": "120363040000000000@g.us", "announce": true, "locked": true }`

#### `GET /groups/invite_code` & `POST /groups/revoke_invite`

Get or revoke group invite code/link.
Payload: `{ "number": "120363040000000000@g.us" }`

#### `POST /groups/join`

Joins a group via invite code.
Payload: `{ "code": "ABC123xyz..." }`

### 3.2 Contact & Profile Management

#### `POST /contacts/profile_picture`

Fetch contact or group profile picture URL.
Payload: `{ "number": "1234567890" }`

#### `POST /contacts/about`

Fetch status/about message of contact.
Payload: `{ "number": "1234567890" }`

#### `POST /contacts/block` & `POST /contacts/unblock`

Block or unblock a contact number.
Payload: `{ "number": "1234567890" }`

### 3.3 Advanced Chat Actions

#### `POST /star_message` & `POST /unstar_message`

Star/unstar message by ID.
Payload: `{ "number": "1234567890", "messageId": "BAE5..." }`

#### `POST /pin_message` & `POST /unpin_message`

Pin/unpin message in chat.
Payload: `{ "number": "1234567890", "messageId": "BAE5...", "duration": 86400 }`

#### `POST /forward_message`

Forward message to target JID.
Payload: `{ "number": "1234567890", "messageId": "BAE5...", "targetNumber": "491701234567" }`

#### `POST /send_status`

Post status/story to broadcast.
Payload: `{ "message": "Good morning!", "url": "https://example.com/pic.jpg" }`

#### `POST /chats/archive` & `POST /chats/unarchive`

Archive or unarchive chat.
Payload: `{ "number": "1234567890" }`

#### `POST /chats/mute` & `POST /chats/unmute`

Mute or unmute chat notifications.
Payload: `{ "number": "1234567890", "durationMs": 28800000 }`

### 3.4 Channels (Newsletters) & Labels

#### `GET /channels/info` / `POST /channels/info`

Get metadata for a WhatsApp Channel (Newsletter) via JID or invite code.
Payload: `{ "number": "120363000000000000@newsletter" }` or `{ "code": "0029Va..." }`

#### `POST /channels/follow` & `POST /channels/unfollow`

Follow or unfollow a WhatsApp Channel.
Payload: `{ "number": "120363000000000000@newsletter" }`

#### `POST /channels/mute` & `POST /channels/unmute`

Mute or unmute a WhatsApp Channel.
Payload: `{ "number": "120363000000000000@newsletter" }`

#### `POST /labels/add_to_chat` & `POST /labels/remove_from_chat`

Add or remove WhatsApp Business labels to/from a chat.
Payload: `{ "number": "1234567890", "labelId": "1" }`
