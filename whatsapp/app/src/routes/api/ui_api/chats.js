import { getSession, sanitizeSessionId, sessions } from '../../../session.js';
import { getMessageText } from '../helpers.js';
import { resolveCanonicalUserKey, normalizeJid } from '../../../utils/security.js';

export async function handleGetChats(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.query.session_id || 'default');
    let session = getSession(sessionId);
    if (!session || !session.messageStore || session.messageStore.size === 0) {
      const activeWithMessages = Array.from(sessions.values()).find(
        (s) => s.messageStore && s.messageStore.size > 0
      );
      if (activeWithMessages) {
        session = activeWithMessages;
      }
    }
    if (!session || !session.messageStore) return res.json([]);

    // Ensure groupCache has participating group subjects
    if (
      session.sock &&
      session.sock.groupFetchAllParticipating &&
      (!session.groupCache || session.groupCache.size === 0)
    ) {
      try {
        const groups = await session.sock.groupFetchAllParticipating();
        for (const [gId, g] of Object.entries(groups)) {
          if (g && g.subject) {
            session.groupCache?.set(gId, g.subject);
          }
        }
      } catch (e) {
        /* ignore fetch error */
      }
    }

    const messages = Array.from(session.messageStore.values());
    const JidMap = {};

    // Build name lookup map from contactCache and pushNames in stored messages
    const contactNames = new Map();
    if (session.contactCache) {
      for (const [cId, contact] of session.contactCache.entries()) {
        const cName = contact.name || contact.notify || contact.verifiedName;
        if (cName) {
          contactNames.set(cId, cName);
          if (contact.lid) {
            contactNames.set(contact.lid, cName);
            const lidNorm = normalizeJid(contact.lid);
            if (lidNorm) contactNames.set(lidNorm, cName);
          }
          const digits = (contact.id || cId || '').split('@')[0].replace(/\D/g, '');
          if (digits && !digits.startsWith('1576')) {
            contactNames.set(`${digits}@s.whatsapp.net`, cName);
          }
          const phoneDigits = (contact.phoneNumber || '').replace(/\D/g, '');
          if (phoneDigits) {
            contactNames.set(`${phoneDigits}@s.whatsapp.net`, cName);
          }
        }
      }
    }

    messages.forEach((msg) => {
      if (!msg.key || !msg.key.remoteJid) return;
      let jid = msg.key.remoteJid;
      if (jid.endsWith('@lid') && msg.key.remoteJidAlt?.endsWith('@s.whatsapp.net')) {
        jid = msg.key.remoteJidAlt;
      }
      if (jid.endsWith('@lid')) {
        const rawLid = jid.split('@')[0].replace(/\D/g, '');
        const resolvedPn = resolveCanonicalUserKey(jid, session);
        if (
          resolvedPn &&
          resolvedPn !== rawLid &&
          !resolvedPn.startsWith('1576') &&
          resolvedPn.length < 14
        ) {
          jid = `${resolvedPn}@s.whatsapp.net`;
        }
      }
      if (
        !jid ||
        (!jid.endsWith('@s.whatsapp.net') && !jid.endsWith('@g.us') && !jid.endsWith('@lid'))
      )
        return;

      // Check if JID is an internal bot LID (starts with 1576... or length >= 14)
      const rawUser = jid.split('@')[0];
      const digits = rawUser.replace(/\D/g, '');
      if (!jid.endsWith('@g.us') && digits.length >= 14 && digits.startsWith('1576')) {
        const resolvedPn = resolveCanonicalUserKey(jid, session);
        if (resolvedPn && resolvedPn !== digits) {
          jid = `${resolvedPn}@s.whatsapp.net`;
        } else {
          // Internal bot LID or test runner mock JID -> skip ghost chat
          return;
        }
      }

      const msgTime = (msg.messageTimestamp?.low || msg.messageTimestamp || 0) * 1000;
      const previewText = getMessageText(msg);

      // Collect pushName for contact if present (only for incoming messages to prevent owner's pushName overwriting contact)
      if (!jid.endsWith('@g.us') && !msg.key.fromMe && msg.pushName) {
        if (!contactNames.has(jid)) {
          contactNames.set(jid, msg.pushName);
        }
      } else if (
        jid.endsWith('@g.us') &&
        msg.key.participant &&
        !msg.key.fromMe &&
        msg.pushName
      ) {
        if (!contactNames.has(msg.key.participant)) {
          contactNames.set(msg.key.participant, msg.pushName);
        }
      }

      if (!JidMap[jid] || msgTime > JidMap[jid].timestamp) {
        JidMap[jid] = {
          jid,
          name: jid.split('@')[0],
          preview: previewText,
          timestamp: msgTime,
          fromMe: msg.key.fromMe || false,
        };
      }
    });

    // Also incorporate chats from session.chatCache that might not have stored messages yet
    if (session.chatCache) {
      for (let jid of session.chatCache.keys()) {
        if (!jid) continue;
        if (jid.endsWith('@lid')) {
          const rawLid = jid.split('@')[0].replace(/\D/g, '');
          const resolvedPn = resolveCanonicalUserKey(jid, session);
          if (
            resolvedPn &&
            resolvedPn !== rawLid &&
            !resolvedPn.startsWith('1576') &&
            resolvedPn.length < 14
          ) {
            jid = `${resolvedPn}@s.whatsapp.net`;
          }
        }
        if (!jid.endsWith('@s.whatsapp.net') && !jid.endsWith('@g.us') && !jid.endsWith('@lid'))
          continue;
        const rawUser = jid.split('@')[0];
        const digits = rawUser.replace(/\D/g, '');
        if (!jid.endsWith('@g.us') && digits.length >= 14 && digits.startsWith('1576')) {
          const resolvedPn = resolveCanonicalUserKey(jid, session);
          if (resolvedPn && resolvedPn !== digits) {
            jid = `${resolvedPn}@s.whatsapp.net`;
          } else {
            continue;
          }
        }
        if (!JidMap[jid]) {
          JidMap[jid] = {
            jid,
            name: jid.split('@')[0],
            preview: '[No messages cached]',
            timestamp: 0,
            fromMe: false,
          };
        }
      }
    }

    // Identify self WhatsApp user JID
    const myJidRaw = session.sock?.user?.id || session.sock?.user?.jid;
    const myJidClean = myJidRaw
      ? `${myJidRaw.split('@')[0].split(':')[0]}@s.whatsapp.net`
      : null;

    // Resolve final display names synchronously (with async background cache enrichment)
    const chats = Object.values(JidMap)
      .map((c) => {
        if (!c.preview || !c.preview.trim()) {
          c.preview = '[Message]';
        }
        if (myJidClean && c.jid === myJidClean) {
          c.name = '__ME_SELF_BOT__';
        } else if (c.jid.endsWith('@g.us')) {
          if (session.groupCache && session.groupCache.has(c.jid)) {
            c.name = session.groupCache.get(c.jid);
          } else {
            c.name = `__GROUP_FALLBACK__:${c.jid.split('@')[0].split('-')[0]}`;
            // Background fetch metadata without blocking response
            if (session.sock) {
              session.sock
                .groupMetadata(c.jid)
                .then((meta) => {
                  if (meta && meta.subject) {
                    session.groupCache?.set(c.jid, meta.subject);
                  }
                })
                .catch(() => {});
            }
          }
        } else if (contactNames.has(c.jid)) {
          c.name = contactNames.get(c.jid);
        } else {
          const norm = normalizeJid(c.jid);
          if (contactNames.has(norm)) {
            c.name = contactNames.get(norm);
          } else {
            const canonicalPn = resolveCanonicalUserKey(c.jid, session);
            if (canonicalPn && contactNames.has(`${canonicalPn}@s.whatsapp.net`)) {
              c.name = contactNames.get(`${canonicalPn}@s.whatsapp.net`);
            } else if (canonicalPn && canonicalPn !== c.jid.split('@')[0]) {
              c.name = canonicalPn;
            }
          }
        }
        return c;
      })
      .sort((a, b) => b.timestamp - a.timestamp);

    res.json(chats);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}
