import { getReqSession } from '../../../session.js';
import { getJid } from '../../../utils/jid.js';
import { trackSent, trackFailure } from '../../../whatsapp/actions.js';
import { ensureConnected, getSendOptions, resolveTargetJid } from '../helpers.js';

export async function handleForwardMessage(req, res) {
  let session;
  try {
    session = getReqSession(req);
    const { number, messageId, targetNumber } = req.body;
    if (!number || !messageId || !targetNumber) {
      return res.status(400).json({ detail: 'Missing number, messageId, or targetNumber' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const targetJid = await resolveTargetJid(session, targetNumber);
    const storedMsg = session.messageStore?.get(messageId);
    if (!storedMsg) {
      return res.status(404).json({ detail: 'Message not found in memory store' });
    }

    const options = getSendOptions(session, targetJid, req.body);
    let sentMsg;
    if (targetJid.endsWith('@newsletter')) {
      // Channels require unencrypted raw media upload rather than E2EE forwarded stanzas
      const msg = storedMsg.message;
      if (msg?.imageMessage) {
        const { downloadMediaMessage } = await import('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(
          storedMsg,
          'buffer',
          {},
          { logger: session.sock?.logger }
        );
        sentMsg = await session.sock.sendMessage(
          targetJid,
          { image: buffer, caption: msg.imageMessage.caption || '' },
          options
        );
      } else if (msg?.videoMessage) {
        const { downloadMediaMessage } = await import('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(
          storedMsg,
          'buffer',
          {},
          { logger: session.sock?.logger }
        );
        sentMsg = await session.sock.sendMessage(
          targetJid,
          {
            video: buffer,
            caption: msg.videoMessage.caption || '',
            gifPlayback: msg.videoMessage.gifPlayback,
          },
          options
        );
      } else if (msg?.audioMessage) {
        const { downloadMediaMessage } = await import('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(
          storedMsg,
          'buffer',
          {},
          { logger: session.sock?.logger }
        );
        sentMsg = await session.sock.sendMessage(
          targetJid,
          { audio: buffer, ptt: msg.audioMessage.ptt },
          options
        );
      } else if (msg?.documentMessage) {
        const { downloadMediaMessage } = await import('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(
          storedMsg,
          'buffer',
          {},
          { logger: session.sock?.logger }
        );
        sentMsg = await session.sock.sendMessage(
          targetJid,
          {
            document: buffer,
            mimetype: msg.documentMessage.mimetype,
            fileName: msg.documentMessage.fileName || 'file',
            caption: msg.documentMessage.caption || '',
          },
          options
        );
      } else if (msg?.conversation || msg?.extendedTextMessage?.text) {
        const text = msg.conversation || msg.extendedTextMessage?.text || '';
        sentMsg = await session.sock.sendMessage(targetJid, { text }, options);
      } else {
        sentMsg = await session.sock.sendMessage(targetJid, { forward: storedMsg }, options);
      }
    } else {
      sentMsg = await session.sock.sendMessage(targetJid, { forward: storedMsg }, options);
    }
    trackSent(session, targetNumber, `[Forwarded Message]`);
    res.json({ status: 'forwarded', id: sentMsg?.key?.id });
  } catch (err) {
    trackFailure(session, req.body?.targetNumber, `[Forwarded Message]`, err.message);
    res.status(500).json({ detail: err.message });
  }
}

export async function handleSendStatus(req, res) {
  let session;
  try {
    session = getReqSession(req);
    const { message, url, caption } = req.body;
    if (!message && !url) {
      return res.status(400).json({ detail: 'Missing message or url for status' });
    }

    const connected = await ensureConnected(session);
    if (!connected) return res.status(503).json({ detail: 'Not connected' });

    const statusJid = 'status@broadcast';
    let payload = {};
    if (url) {
      payload = { image: { url }, caption: caption || message || '' };
    } else {
      payload = { text: message };
    }

    const rawRecipients = Array.isArray(req.body?.recipients)
      ? req.body.recipients.map((r) => getJid(String(r).trim())).filter(Boolean)
      : [];
    const ownId = session.sock?.user?.id
      ? `${String(session.sock.user.id).split(':')[0].split('@')[0]}@s.whatsapp.net`
      : null;
    const ownLid = session.sock?.user?.lid
      ? `${String(session.sock.user.lid).split(':')[0].split('@')[0]}@lid`
      : null;
    const normalizeStatusJid = (j) => {
      if (typeof j !== 'string' || !j.includes('@')) return null;
      const [local, domain] = j.split('@');
      const cleanLocal = local.split(':')[0];
      if (!cleanLocal || (domain !== 's.whatsapp.net' && domain !== 'lid')) return null;
      return `${cleanLocal}@${domain}`;
    };
    const cachedContacts = session.contactCache ? Array.from(session.contactCache.keys()) : [];
    const cachedChats = session.chatCache ? Array.from(session.chatCache.keys()) : [];
    const baseCandidates =
      rawRecipients.length > 0
        ? rawRecipients
        : [...cachedContacts, ...cachedChats].filter((j) =>
            String(j).endsWith('@s.whatsapp.net')
          );
    const statusJidList = [
      ...new Set([...baseCandidates, ownId || ownLid].map(normalizeStatusJid).filter(Boolean)),
    ];
    const statusOptions = { statusJidList };
    const sentMsg = await session.sock.sendMessage(statusJid, payload, statusOptions);
    const msgId = sentMsg?.key?.id;
    // Brief check for immediate server rejection ack (e.g. error 400 on status@broadcast)
    if (msgId && session.sock?.ev) {
      const ackError = await new Promise((resolve) => {
        const timer = setTimeout(() => {
          session.sock.ev.off('messages.update', onUpdate);
          resolve(null);
        }, 1500);
        function onUpdate(updates) {
          for (const u of updates || []) {
            if (
              u.key?.id === msgId &&
              (u.update?.status === 0 || u.update?.status === 'ERROR')
            ) {
              clearTimeout(timer);
              session.sock.ev.off('messages.update', onUpdate);
              resolve(u.update?.messageStubParameters?.[0] || 'Unknown');
              return;
            }
          }
        }
        session.sock.ev.on('messages.update', onUpdate);
      });
      if (ackError) {
        trackFailure(
          session,
          'status@broadcast',
          `[Status Update] ${message || caption || ''}`,
          `Server rejection (${ackError})`
        );
        return res.status(502).json({
          detail: `WhatsApp server rejected status with error: ${ackError}`,
          id: msgId,
          recipients: statusJidList.length,
        });
      }
    }
    trackSent(session, 'status@broadcast', `[Status Update] ${message || caption || ''}`);
    res.json({ status: 'sent', id: msgId, recipients: statusJidList.length });
  } catch (err) {
    trackFailure(
      session,
      'status@broadcast',
      `[Status Update] ${req.body?.message || req.body?.caption || ''}`,
      err.message
    );
    res.status(500).json({ detail: err.message });
  }
}
