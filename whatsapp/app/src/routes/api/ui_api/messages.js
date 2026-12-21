import { getSession, sanitizeSessionId, sessions } from '../../../session.js';
import { getMessageText } from '../helpers.js';
import { resolveCanonicalUserKey, isMessageForJid } from '../../../utils/security.js';

export function handleGetMessages(req, res) {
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
    const targetJid = req.query.jid;

    if (!targetJid) return res.status(400).json({ detail: 'Missing jid parameter' });
    if (!session || !session.messageStore) return res.json([]);

    // PERF PATCH: only return the most recent messages (default 100) so large chats
    // don't send MBs through the ingress on every 2.5s poll.
    const msgLimit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 1000);
    const tsOf = (m) => Number(m.messageTimestamp?.low || m.messageTimestamp || 0);
    const messages = Array.from(session.messageStore.values())
      .filter((msg) => isMessageForJid(msg, targetJid, session))
      .sort((a, b) => tsOf(a) - tsOf(b))
      .slice(-msgLimit)
      .map((msg) => {
        const timestamp = (msg.messageTimestamp?.low || msg.messageTimestamp || 0) * 1000;
        const text = getMessageText(msg);

        const mediaUrl = msg._mediaUrl || null;
        const mediaType = msg._mediaType || null;
        const mediaMime = msg._mediaMime || null;
        const caption = msg._caption || null;

        let quotedId = null,
          quotedText = null,
          quotedSender = null;
        const ctx =
          msg.message?.extendedTextMessage?.contextInfo ||
          msg.message?.imageMessage?.contextInfo ||
          msg.message?.videoMessage?.contextInfo ||
          msg.message?.audioMessage?.contextInfo ||
          msg.message?.documentMessage?.contextInfo ||
          msg.message?.stickerMessage?.contextInfo;
        if (ctx?.stanzaId) {
          quotedId = ctx.stanzaId;
          quotedSender = ctx.participant || ctx.remoteJid || null;
          const qMsg = session.messageStore.get(ctx.stanzaId);
          quotedText = qMsg
            ? getMessageText(qMsg)
            : ctx.quotedMessage?.conversation ||
              ctx.quotedMessage?.extendedTextMessage?.text ||
              ctx.quotedMessage?.imageMessage?.caption ||
              ctx.quotedMessage?.videoMessage?.caption ||
              '...';
        }

        const participant = msg.key.participant || msg.participant;
        const senderName = msg.key.fromMe
          ? 'You'
          : msg.pushName
            ? msg.pushName
            : resolveCanonicalUserKey(participant || targetJid, session) ||
              (participant || targetJid ? (participant || targetJid).split('@')[0] : 'Unknown');

        let buttons = [];
        let rawMsg = msg.message;
        if (rawMsg?.ephemeralMessage) rawMsg = rawMsg.ephemeralMessage.message;
        if (rawMsg?.viewOnceMessage) rawMsg = rawMsg.viewOnceMessage.message;
        if (rawMsg?.viewOnceMessageV2) rawMsg = rawMsg.viewOnceMessageV2.message;

        // Poll extraction
        const pollCreation =
          rawMsg?.pollCreationMessage ||
          rawMsg?.pollCreationMessageV2 ||
          rawMsg?.pollCreationMessageV3;
        let pollData = null;
        if (pollCreation) {
          pollData = {
            name: pollCreation.name || 'Poll',
            options: (pollCreation.options || []).map((o) =>
              typeof o === 'string' ? o : o.optionName || 'Option'
            ),
            selectableCount: pollCreation.selectableCount || 1,
          };
        }

        // Location extraction
        const locMsg = rawMsg?.locationMessage || rawMsg?.liveLocationMessage;
        let locationData = null;
        if (locMsg) {
          locationData = {
            degreesLatitude: locMsg.degreesLatitude,
            degreesLongitude: locMsg.degreesLongitude,
            name: locMsg.name || locMsg.address || null,
            address: locMsg.address || null,
            isLive: Boolean(rawMsg?.liveLocationMessage),
          };
        }

        // Contact extraction
        const contactMsg = rawMsg?.contactMessage || rawMsg?.contactsArrayMessage?.contacts?.[0];
        let contactData = null;
        if (contactMsg) {
          const displayName =
            contactMsg.displayName ||
            (contactMsg.vcard ? contactMsg.vcard.match(/FN:(.*)/)?.[1]?.trim() : null) ||
            'Contact';
          const phone = contactMsg.vcard
            ? contactMsg.vcard.match(/TEL.*:(.*)/)?.[1]?.trim()
            : null;
          contactData = {
            displayName,
            phone,
            vcard: contactMsg.vcard || null,
          };
        }

        // Event extraction
        const evMsg = rawMsg?.eventMessage;
        let eventData = null;
        if (evMsg) {
          eventData = {
            name: evMsg.name || 'Event',
            description: evMsg.description || '',
            startTime: evMsg.startTime ? Number(evMsg.startTime) : null,
            location: evMsg.location?.name || null,
            joinLink: evMsg.joinLink || null,
            isCanceled: Boolean(evMsg.isCanceled),
          };
        }

        if (rawMsg?.buttonsMessage?.buttons) {
          buttons = rawMsg.buttonsMessage.buttons.map((b) => ({
            id: b.buttonId || b.nativeFlowInfo?.name || '',
            text: b.buttonText?.displayText || b.nativeFlowInfo?.name || 'Button',
          }));
        } else if (rawMsg?.templateMessage?.hydratedTemplate?.hydratedButtons) {
          buttons = rawMsg.templateMessage.hydratedTemplate.hydratedButtons.map((b) => {
            if (b.quickReplyButton) {
              return { id: b.quickReplyButton.id, text: b.quickReplyButton.displayText };
            }
            if (b.urlButton) {
              return {
                id: b.urlButton.url,
                text: `🔗 ${b.urlButton.displayText}`,
                url: b.urlButton.url,
              };
            }
            if (b.callButton) {
              return { id: b.callButton.phoneNumber, text: `📞 ${b.callButton.displayText}` };
            }
            return { id: '', text: 'Button' };
          });
        } else if (rawMsg?.interactiveMessage?.nativeFlowMessage?.buttons) {
          buttons = rawMsg.interactiveMessage.nativeFlowMessage.buttons.map((b) => ({
            id: b.name || '',
            text: b.buttonParamsJson
              ? (() => {
                  try {
                    return JSON.parse(b.buttonParamsJson)?.display_text || b.name;
                  } catch (e) {
                    return b.name;
                  }
                })()
              : b.name,
          }));
        } else if (rawMsg?.listMessage?.sections) {
          rawMsg.listMessage.sections.forEach((sec) => {
            if (sec.rows) {
              sec.rows.forEach((r) => {
                buttons.push({ id: r.rowId, text: r.title, description: r.description });
              });
            }
          });
        }

        const effectiveMediaType =
          mediaType ||
          (rawMsg?.stickerMessage
            ? 'sticker'
            : rawMsg?.imageMessage
              ? 'image'
              : rawMsg?.videoMessage
                ? 'video'
                : rawMsg?.audioMessage
                  ? 'audio'
                  : rawMsg?.documentMessage
                    ? 'document'
                    : null);

        return {
          id: msg.key.id,
          fromMe: msg.key.fromMe || false,
          senderName,
          senderJid: participant || (msg.key.fromMe ? null : targetJid),
          text: text || caption || null,
          caption,
          timestamp,
          mediaUrl,
          mediaType: effectiveMediaType,
          mediaMime,
          poll: pollData,
          location: locationData,
          contact: contactData,
          eventData,
          quotedId,
          quotedText,
          quotedSender,
          buttons,
          ack: msg._ack != null ? msg._ack : msg.status != null ? msg.status : null,
          reactions: msg._reactions || [],
          starred: msg.starred || false,
        };
      })
      .filter(
        (m) =>
          m.text ||
          m.mediaUrl ||
          (m.buttons && m.buttons.length > 0) ||
          m.poll ||
          m.location ||
          m.contact ||
          m.eventData ||
          m.mediaType ||
          m.id
      )
      .sort((a, b) => a.timestamp - b.timestamp);

    res.json(messages);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}

export function handleSearchMessages(req, res) {
  try {
    const sessionId = sanitizeSessionId(req.query.session_id || 'default');
    const session = getSession(sessionId);
    const jid = req.query.jid;
    const q = (req.query.q || '').toLowerCase().trim();
    if (!jid || !q) return res.json([]);
    if (!session || !session.messageStore) return res.json([]);
    const results = Array.from(session.messageStore.values())
      .filter((msg) => isMessageForJid(msg, jid, session))
      .filter((msg) => {
        const t = getMessageText(msg) || '';
        return t.toLowerCase().includes(q);
      })
      .map((msg) => ({
        id: msg.key.id,
        fromMe: msg.key.fromMe || false,
        text: getMessageText(msg),
        timestamp: (msg.messageTimestamp?.low || msg.messageTimestamp || 0) * 1000,
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
    res.json(results);
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
}
