import { delay } from '@whiskeysockets/baileys';
import { getQuotedMessage } from '../../whatsapp/events/index.js';
import { getJid } from '../../utils/jid.js';

/**
 * Resolves a target number or JID to the best WhatsApp JID for sending.
 * For @s.whatsapp.net (PN) JIDs, prefers a known @lid from Baileys lidMapping
 * or onWhatsApp() to avoid smax-invalid (479) addressing rejections in Baileys v7.2+.
 */
export async function resolveTargetJid(session, number) {
  const jid = getJid(number);
  if (!jid || !jid.endsWith('@s.whatsapp.net')) {
    return jid;
  }

  const rawUser = jid.split('@')[0];
  const candidateLid = `${rawUser}@lid`;
  if (session?.chatCache?.has(candidateLid) || session?.contactCache?.has(candidateLid)) {
    return candidateLid;
  }
  try {
    const lidMapping = session?.sock?.signalRepository?.lidMapping;
    if (lidMapping && typeof lidMapping.getPNForLID === 'function') {
      const pnForLid = await lidMapping.getPNForLID(candidateLid);
      if (pnForLid) {
        return candidateLid;
      }
    }
  } catch {
    // Not a LID; continue with PN -> LID resolution
  }

  try {
    const lidMapping = session?.sock?.signalRepository?.lidMapping;
    if (lidMapping && typeof lidMapping.getLIDForPN === 'function') {
      const lid = await lidMapping.getLIDForPN(jid);
      if (lid && typeof lid === 'string' && lid.endsWith('@lid')) {
        return lid;
      }
    }
  } catch {
    // Fall through to onWhatsApp lookup
  }

  try {
    if (typeof session?.sock?.onWhatsApp === 'function') {
      const results = await session.sock.onWhatsApp(jid);
      const match = Array.isArray(results) ? results[0] : null;
      if (match?.lid && typeof match.lid === 'string' && match.lid.endsWith('@lid')) {
        return match.lid;
      }
    }
  } catch {
    // Fall back to standard PN JID
  }

  return jid;
}

export function getSendOptions(session, jid, reqBody = {}, extra = {}) {
  const options = { ...extra };
  if (typeof jid === 'string' && jid.endsWith('@newsletter')) {
    // WhatsApp channels (@newsletter) do not support quoted replies or ephemeral expiration
    return options;
  }
  const quotedId = reqBody?.quotedMessageId || reqBody?.quoted_message_id;
  if (quotedId) {
    const quotedMsg = getQuotedMessage(session, quotedId);
    if (quotedMsg) options.quoted = quotedMsg;
  }
  const exp = reqBody?.expiration ?? reqBody?.ephemeralExpiration ?? reqBody?.ephemeral_expiration;
  if (exp !== undefined && exp !== null && !isNaN(Number(exp))) {
    const num = Number(exp);
    if (num > 0) {
      options.ephemeralExpiration = num;
    }
  } else if (session?.chatCache && jid) {
    const cached = session.chatCache.get(jid);
    if (cached && typeof cached === 'object' && cached.ephemeralExpiration) {
      options.ephemeralExpiration = Number(cached.ephemeralExpiration);
    }
  }
  return options;
}

export async function ensureConnected(session, maxWaitMs = 3000) {
  if (!session) return false;
  if (session.isConnected) return true;
  if (session.sock && !session.sock.ws?.isClosed) {
    const startTime = Date.now();
    while (Date.now() - startTime < maxWaitMs) {
      await delay(250);
      if (session.isConnected) return true;
    }
  }
  return session.isConnected;
}

/**
 * Validates session and active connection, sending HTTP 503 error response if not connected.
 * Returns session if connected, or null if response was handled.
 */
export async function requireConnectedSession(req, res, maxWaitMs = 3000) {
  const { getReqSession } = await import('../../session.js');
  const session = getReqSession(req);
  const connected = await ensureConnected(session, maxWaitMs);
  if (!connected) {
    res.status(503).json({ detail: 'Not connected to WhatsApp' });
    return null;
  }
  return session;
}

export function getMessageText(msg) {
  if (!msg) return '';
  if (typeof msg === 'string') return msg;
  if (msg._text) return msg._text;
  if (msg.text && typeof msg.text === 'string') return msg.text;
  if (!msg.message) return '';

  let m = msg.message;
  if (m.ephemeralMessage) m = m.ephemeralMessage.message;
  if (m.viewOnceMessage) m = m.viewOnceMessage.message;
  if (m.viewOnceMessageV2) m = m.viewOnceMessageV2.message;
  if (m.documentWithCaptionMessage) m = m.documentWithCaptionMessage.message;
  if (!m) return '';

  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.documentMessage?.caption ||
    m.buttonsMessage?.contentText ||
    m.buttonsMessage?.text ||
    m.buttonsMessage?.headerType ||
    m.templateMessage?.hydratedTemplate?.hydratedContentText ||
    m.interactiveMessage?.body?.text ||
    m.interactiveMessage?.header?.title ||
    m.listMessage?.description ||
    m.listMessage?.title ||
    m.buttonsResponseMessage?.selectedDisplayText ||
    m.templateButtonReplyMessage?.selectedId ||
    m.templateButtonReplyMessage?.selectedDisplayText ||
    m.interactiveResponseMessage?.body?.text ||
    m.groupInviteMessage?.caption ||
    m.locationMessage?.name ||
    m.locationMessage?.address ||
    (m.contactMessage ? `👤 Contact: ${m.contactMessage.displayName || 'Card'}` : '') ||
    (m.locationMessage ? '📍 Location' : '') ||
    (m.liveLocationMessage ? '📍 Live Location' : '') ||
    (m.eventMessage ? `📅 Event: ${m.eventMessage.name || 'Event'}` : '') ||
    (m.imageMessage ? '🖼️ Image' : '') ||
    (m.videoMessage ? '📹 Video' : '') ||
    (m.audioMessage ? '🎵 Audio' : '') ||
    (m.stickerMessage ? '🎨 Sticker' : '') ||
    (m.documentMessage ? '📄 Document' : '') ||
    (m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3
      ? `📊 Poll: ${(m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3).name || 'Poll'}`
      : '') ||
    ''
  );
}

export function getLastMessagesForChat(session, jid) {
  if (!session?.messageStore || !jid) return [];
  const normalizedJid = String(jid).toLowerCase();
  let latest = null;

  for (const msg of session.messageStore.values()) {
    const remoteJid = msg.key?.remoteJid;
    if (
      remoteJid &&
      (remoteJid.toLowerCase() === normalizedJid ||
        remoteJid.split('@')[0] === normalizedJid.split('@')[0])
    ) {
      if (!latest || Number(msg.messageTimestamp || 0) > Number(latest.messageTimestamp || 0)) {
        latest = msg;
      }
    }
  }

  if (latest && latest.key?.id && latest.key?.remoteJid) {
    const rawTs = Number(latest.messageTimestamp?.low || latest.messageTimestamp || 0);
    const validTs = !isNaN(rawTs) && rawTs > 0 ? rawTs : Math.floor(Date.now() / 1000);
    return [
      {
        key: latest.key,
        messageTimestamp: validTs,
      },
    ];
  }

  return [];
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    const errMsg = String(err?.message || err || 'Unknown error');
    console.error('❌ Unhandled route error [%s %s]: %s', req.method, req.path, errMsg);
    if (!res.headersSent) {
      res.status(500).json({ detail: errMsg });
    }
  });
};
