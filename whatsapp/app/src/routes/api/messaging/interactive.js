import { getReqSession } from '../../../session.js';
import { trackSent, trackFailure } from '../../../whatsapp/actions.js';
import { ensureConnected, getSendOptions, resolveTargetJid } from '../helpers.js';
import {
  syncWhatsAppDeleteToTelegram,
  syncWhatsAppEditToTelegram,
  syncWhatsAppReactionToTelegram,
} from '../../../whatsapp/telegram/listener.js';

export async function handleRevokeMessage(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId } = req.body;
    if (!number || !messageId)
      return res.status(400).json({ detail: 'Missing number or messageId' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    await session.sock.sendMessage(jid, {
      delete: { remoteJid: jid, fromMe: true, id: messageId },
    });
    syncWhatsAppDeleteToTelegram(messageId, jid);
    res.json({ status: 'revoked' });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleEditMessage(req, res) {
  try {
    const session = getReqSession(req);
    const number = req.body.number;
    const messageId = req.body.messageId || req.body.message_id || req.body.id;
    const newText =
      req.body.newText || req.body.new_content || req.body.text || req.body.message;
    if (!number || !messageId || !newText) {
      return res.status(400).json({ detail: 'Missing number, messageId, or newText' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    await session.sock.sendMessage(jid, {
      text: newText,
      edit: { remoteJid: jid, fromMe: true, id: messageId },
    });
    syncWhatsAppEditToTelegram(messageId, jid, newText);
    res.json({ status: 'edited' });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleSendList(req, res) {
  let session;
  try {
    session = getReqSession(req);
    const { number, title, buttonText, sections } = req.body;
    if (!number || !title || !sections)
      return res.status(400).json({ detail: 'Missing parameters' });

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const options = getSendOptions(session, jid, req.body);
    const sentMsg = await session.sock.sendMessage(
      jid,
      {
        text: title,
        buttonText: buttonText || 'Select Option',
        sections,
      },
      options
    );
    trackSent(session, number, `[List] ${title}`);
    res.json({ status: 'sent', id: sentMsg?.key?.id });
  } catch (err) {
    trackFailure(session, req.body?.number, `[List] ${req.body?.title || ''}`, err.message);
    res.status(500).json({ detail: err.message });
  }
}

export async function handleSendContact(req, res) {
  let session;
  try {
    session = getReqSession(req);
    const { number, contactName, contactNumber } = req.body;
    if (!number || !contactName || !contactNumber) {
      return res.status(400).json({ detail: 'Missing parameters' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const vcard =
      'BEGIN:VCARD\n' +
      'VERSION:3.0\n' +
      `FN:${contactName}\n` +
      `TEL;type=CELL;type=VOICE;waid=${contactNumber.replace(/[^0-9]/g, '')}:+${contactNumber.replace(/[^0-9]/g, '')}\n` +
      'END:VCARD';

    const options = getSendOptions(session, jid, req.body);
    const sentMsg = await session.sock.sendMessage(
      jid,
      {
        contacts: { displayName: contactName, contacts: [{ vcard }] },
      },
      options
    );
    trackSent(session, number, `[Contact] ${contactName}`);
    res.json({ status: 'sent', id: sentMsg?.key?.id });
  } catch (err) {
    trackFailure(
      session,
      req.body?.number,
      `[Contact] ${req.body?.contactName || ''}`,
      err.message
    );
    res.status(500).json({ detail: err.message });
  }
}

export async function handleSendReaction(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId, reaction } = req.body;
    if (!number || !messageId) {
      return res.status(400).json({ detail: 'Missing number or messageId' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const targetMsg = session.messageStore?.get(messageId);

    // Use the full stored key (includes fromMe + participant for groups).
    // Reconstruct manually only as a fallback when the message isn't cached.
    const msgKey = targetMsg?.key ?? {
      remoteJid: jid,
      fromMe: false,
      id: messageId,
    };

    await session.sock.sendMessage(jid, {
      react: {
        text: reaction || '',
        key: msgKey,
      },
    });
    syncWhatsAppReactionToTelegram(messageId, jid, reaction || '').catch(() => null);

    // Update reaction locally in messageStore immediately
    if (targetMsg) {
      if (!targetMsg._reactions) targetMsg._reactions = [];
      const myJid = session.sock?.user?.id
        ? session.sock.user.id.split(':')[0] + '@s.whatsapp.net'
        : 'me';
      targetMsg._reactions = targetMsg._reactions.filter((r) => r.sender !== myJid);
      if (reaction) {
        targetMsg._reactions.push({ emoji: reaction, sender: myJid });
      }
    }

    res.json({ status: 'reaction_sent' });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleStarMessage(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId, star = true } = req.body;
    if (!number || !messageId) {
      return res.status(400).json({ detail: 'Missing number or messageId' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const targetMsg = session.messageStore?.get(messageId);
    const msgKey = targetMsg?.key ?? { remoteJid: jid, id: messageId, fromMe: false };

    await session.sock.chatModify({ star: { messages: [msgKey], star: !!star } }, jid);
    res.json({ status: star ? 'starred' : 'unstarred', messageId });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleUnstarMessage(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId } = req.body;
    if (!number || !messageId) {
      return res.status(400).json({ detail: 'Missing number or messageId' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const targetMsg = session.messageStore?.get(messageId);
    const msgKey = targetMsg?.key ?? { remoteJid: jid, id: messageId, fromMe: false };

    await session.sock.chatModify({ star: { messages: [msgKey], star: false } }, jid);
    res.json({ status: 'unstarred', messageId });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handlePinMessage(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId, duration = 86400, fromMe, participant } = req.body;
    if (!number || !messageId) {
      return res.status(400).json({ detail: 'Missing number or messageId' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const targetMsg = session.messageStore?.get(messageId);
    const msgKey = targetMsg?.key ?? {
      remoteJid: jid,
      id: messageId,
      fromMe: fromMe ?? false,
      ...(participant ? { participant } : {}),
    };

    await session.sock.sendMessage(jid, {
      pin: msgKey,
      type: 1,
      time: duration,
    });
    res.json({ status: 'pinned', messageId });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleUnpinMessage(req, res) {
  try {
    const session = getReqSession(req);
    const { number, messageId, fromMe, participant } = req.body;
    if (!number || !messageId) {
      return res.status(400).json({ detail: 'Missing number or messageId' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const jid = await resolveTargetJid(session, number);
    const targetMsg = session.messageStore?.get(messageId);
    const msgKey = targetMsg?.key ?? {
      remoteJid: jid,
      id: messageId,
      fromMe: fromMe ?? false,
      ...(participant ? { participant } : {}),
    };

    await session.sock.sendMessage(jid, {
      pin: msgKey,
      type: 2,
    });
    res.json({ status: 'unpinned', messageId });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}
