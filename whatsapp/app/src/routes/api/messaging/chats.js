import { getReqSession } from '../../../session.js';
import { ensureConnected, getLastMessagesForChat, resolveTargetJid } from '../helpers.js';

export async function handleArchiveChat(req, res) {
  try {
    const session = getReqSession(req);
    const { number } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const lastMessages = getLastMessagesForChat(session, jid);
    await session.sock.chatModify({ archive: true, lastMessages }, jid);
    res.json({ status: 'archived', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleUnarchiveChat(req, res) {
  try {
    const session = getReqSession(req);
    const { number } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const lastMessages = getLastMessagesForChat(session, jid);
    await session.sock.chatModify({ archive: false, lastMessages }, jid);
    res.json({ status: 'unarchived', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleMuteChat(req, res) {
  try {
    const session = getReqSession(req);
    const { number, durationMs = 8 * 3600 * 1000 } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    await session.sock.chatModify({ mute: durationMs }, jid);
    res.json({ status: 'muted', jid, durationMs });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleUnmuteChat(req, res) {
  try {
    const session = getReqSession(req);
    const { number } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    await session.sock.chatModify({ mute: null }, jid);
    res.json({ status: 'unmuted', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleMarkAsUnread(req, res) {
  try {
    const session = getReqSession(req);
    const { number } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const lastMessages = getLastMessagesForChat(session, jid);
    await session.sock.chatModify({ markRead: false, lastMessages }, jid);
    res.json({ status: 'marked_unread', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleClearChat(req, res) {
  try {
    const session = getReqSession(req);
    const { number } = req.body;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const lastMessages = getLastMessagesForChat(session, jid);
    if (!lastMessages.length) {
      return res
        .status(409)
        .json({ detail: 'No known messages in message store for this chat to clear range' });
    }
    await session.sock.chatModify({ clear: true, lastMessages }, jid);
    res.json({ status: 'cleared', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleDeleteChat(req, res) {
  try {
    const session = getReqSession(req);
    const number = req.body?.number || req.query?.number;
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const lastMessages = getLastMessagesForChat(session, jid);
    if (!lastMessages.length) {
      return res
        .status(409)
        .json({ detail: 'No known messages in message store for this chat to delete range' });
    }
    await session.sock.chatModify({ delete: true, lastMessages }, jid);
    res.json({ status: 'deleted', jid });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleGetChatMessages(req, res) {
  try {
    const session = getReqSession(req);
    const number = req.body?.number || req.query?.number;
    const limit = parseInt(req.body?.limit || req.query?.limit || '50', 10);
    if (!number) return res.status(400).json({ detail: 'Missing number' });

    const jid = await resolveTargetJid(session, number);
    const messages = [];

    if (session.messageStore) {
      for (const msg of session.messageStore.values()) {
        if (
          msg.key?.remoteJid === jid ||
          msg.key?.remoteJid?.split('@')[0] === jid.split('@')[0]
        ) {
          messages.push(msg);
          if (messages.length >= limit) break;
        }
      }
    }
    res.json({ jid, count: messages.length, messages });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}
