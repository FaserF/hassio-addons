import { getSession, sanitizeSessionId } from '../../../session.js';
import { getJid } from '../../../utils/jid.js';
import {
  resolveCanonicalUserKey,
  isSameUser,
  isMessageForJid,
} from '../../../utils/security.js';

export function handleGetPresence(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.query.session_id || 'default');
    const session = getSession(sessionId);
    const jid = req.query.jid;
    if (!jid) return res.json({ typing: false });
    const p = session._presenceStore?.get(jid);
    if (!p || Date.now() - p.lastSeen > 10000) return res.json({ typing: false });
    res.json({ typing: p.status === 'composing', status: p.status });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleCreateGroup(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.body.session_id || 'default');
    const session = getSession(sessionId);
    if (!session || !session.sock || !session.isConnected) {
      return res.status(400).json({ detail: 'WhatsApp session not connected' });
    }
    const { subject, participants } = req.body;
    if (!subject || !participants || !Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({ detail: 'Missing subject or participants list' });
    }
    const formattedParticipants = participants.map((p) => getJid(p));
    const group = await session.sock.groupCreate(subject, formattedParticipants);
    res.json({ success: true, status: 'created', group });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleAddGroupParticipant(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.body.session_id || 'default');
    const session = getSession(sessionId);
    if (!session || !session.sock || !session.isConnected) {
      return res.status(400).json({ detail: 'WhatsApp session not connected' });
    }
    const { groupJid, participantJid } = req.body;
    if (!groupJid || !participantJid) {
      return res.status(400).json({ detail: 'Missing groupJid or participantJid' });
    }
    const cleanParticipant = participantJid.includes('@')
      ? participantJid
      : participantJid + '@s.whatsapp.net';
    const result = await session.sock.groupParticipantsUpdate(
      groupJid,
      [cleanParticipant],
      'add'
    );
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleRemoveGroupParticipant(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.body.session_id || 'default');
    const session = getSession(sessionId);
    if (!session || !session.sock || !session.isConnected) {
      return res.status(400).json({ detail: 'WhatsApp session not connected' });
    }
    const { groupJid, participantJid } = req.body;
    if (!groupJid || !participantJid) {
      return res.status(400).json({ detail: 'Missing groupJid or participantJid' });
    }
    const cleanParticipant = participantJid.includes('@')
      ? participantJid
      : participantJid + '@s.whatsapp.net';
    const result = await session.sock.groupParticipantsUpdate(
      groupJid,
      [cleanParticipant],
      'remove'
    );
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handlePollVote(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.body.session_id || 'default');
    const session = getSession(sessionId);
    if (!session || !session.sock || !session.isConnected) {
      return res.status(400).json({ detail: 'WhatsApp session not connected' });
    }
    const { jid, option } = req.body;
    if (!jid || !option) {
      return res.status(400).json({ detail: 'Missing jid or option' });
    }

    await session.sock.sendMessage(jid, {
      text: `🗳️ Vote: ${option}`,
    });
    res.json({ success: true, option });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export async function handleGetAvatar(req, res) {
  const sessionId = sanitizeSessionId(req.query.session_id || 'default');
  const session = getSession(sessionId);
  const jid = req.query.jid;
  if (!jid || !session.sock) return res.json({ success: false, url: null });

  try {
    let url = null;
    try {
      url = await session.sock.profilePictureUrl(jid, 'preview');
    } catch (e) {
      url = await session.sock.profilePictureUrl(jid, 'image');
    }
    if (url) {
      return res.json({ success: true, url });
    }
    res.json({ success: false, url: null });
  } catch (err) {
    res.json({ success: false, url: null });
  }
}

export async function handleGetChatInfo(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.query.session_id || 'default');
    const session = getSession(sessionId);
    const jid = req.query.jid;
    if (!jid) return res.status(400).json({ error: 'JID required' });

    const isGroup = jid.endsWith('@g.us');
    const info = { jid, isGroup };

    if (isGroup && session.sock) {
      try {
        const metadata = await session.sock.groupMetadata(jid);
        info.name = metadata.subject;
        info.description = metadata.desc ? metadata.desc.toString() : '';
        info.owner = metadata.owner;
        info.creation = metadata.creation;
        info.restrict = !!metadata.restrict;
        info.announce = !!metadata.announce;
        const botJidRaw = session.sock?.user?.id || '';
        const cleanBotId = botJidRaw ? botJidRaw.split('@')[0].split(':')[0] : '';
        let isBotAdmin = false;
        if (botJidRaw && metadata.participants) {
          const botPart = metadata.participants.find((p) => {
            const cleanPId = p.id.split('@')[0].split(':')[0];
            return cleanPId === cleanBotId;
          });
          if (botPart && (botPart.admin === 'admin' || botPart.admin === 'superadmin')) {
            isBotAdmin = true;
          }
        }
        info.botJidRaw = botJidRaw;
        info.botUserNum = cleanBotId;
        info.isBotAdmin = isBotAdmin;
        info.canEditGroupInfo = !metadata.restrict || isBotAdmin;
        info.participantsCount = metadata.participants ? metadata.participants.length : 0;
        info.participants = (metadata.participants || []).map((p) => {
          let pName = p.id.split('@')[0];
          if (session.contactCache && session.contactCache.has(p.id)) {
            const c = session.contactCache.get(p.id);
            pName = c.name || c.notify || pName;
          }
          const cleanPId = p.id.split('@')[0].split(':')[0];
          const isBot = Boolean(cleanBotId && cleanPId === cleanBotId);
          return { id: p.id, name: pName, admin: p.admin, isBot };
        });
      } catch (err) {
        if (session.groupCache && session.groupCache.has(jid)) {
          info.name = session.groupCache.get(jid);
        }
      }
    } else {
      let displayName = jid.split('@')[0];
      let username = null;
      let matchedContact = null;
      if (session.contactCache) {
        matchedContact = session.contactCache.get(jid);
        if (!matchedContact) {
          for (const c of session.contactCache.values()) {
            if (c.id && isSameUser(c.id, jid, session)) {
              matchedContact = c;
              break;
            }
          }
        }
      }
      if (matchedContact) {
        displayName = matchedContact.name || matchedContact.notify || displayName;
        username = matchedContact.notify || matchedContact.verifiedName || null;
        info.status = matchedContact.status || '';
      }
      if (session.messageStore) {
        const lastWithPushName = Array.from(session.messageStore.values()).find(
          (m) => isMessageForJid(m, jid, session) && !m.key?.fromMe && m.pushName
        );
        if (lastWithPushName) {
          username = username || lastWithPushName.pushName;
          if (displayName === jid.split('@')[0]) displayName = lastWithPushName.pushName;
        }
      }
      const canonical = resolveCanonicalUserKey(jid, session);
      if (displayName === jid.split('@')[0] && canonical && canonical !== jid.split('@')[0]) {
        displayName = canonical;
      }
      info.name = displayName;
      info.username = username;
      const phoneDigits = (canonical || jid.split('@')[0]).replace(/\D/g, '');
      info.phone = phoneDigits && !phoneDigits.startsWith('1576') ? `+${phoneDigits}` : null;
      if (session.sock) {
        try {
          const st = await session.sock.fetchStatus(jid);
          // Baileys fetchStatus returns an array of [{ jid, status: { status, setAt } }] or simple object/string
          const entry = Array.isArray(st) ? st[0] : st;
          const statusVal =
            entry?.status?.status ??
            entry?.status ??
            (typeof entry === 'string' ? entry : null);
          if (statusVal && typeof statusVal === 'string') {
            info.status = statusVal;
          }
        } catch (e) {}
      }
    }

    try {
      info.avatarUrl = await session.sock?.profilePictureUrl(jid, 'preview');
    } catch {}

    res.json(info);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}
