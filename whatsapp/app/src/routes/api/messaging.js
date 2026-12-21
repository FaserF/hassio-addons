import mime from 'mime-types';
import { logger } from '../../logger.js';
import { authMiddleware } from '../../middleware.js';
import { getReqSession } from '../../session.js';
import { getJid } from '../../utils/jid.js';
import { trackSent, trackFailure } from '../../whatsapp/actions.js';
import {
  ensureConnected,
  asyncHandler,
  getLastMessagesForChat,
  getSendOptions,
  resolveTargetJid,
} from './helpers.js';
import { generateMessageID, validateSafeHttpUrl } from '../../utils/security.js';
import {
  syncWhatsAppDeleteToTelegram,
  syncWhatsAppEditToTelegram,
  syncWhatsAppReactionToTelegram,
} from '../../whatsapp/telegram/listener.js';

export function registerMessagingRoutes(app) {
  app.post(
    '/send_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, message, mentions } = req.body;
        if (!number || !message)
          return res.status(400).json({ detail: 'Missing number or message' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected to WhatsApp' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        // Mentions: an optional `mentions` array (numbers or JIDs) plus any `@<number>` written in the text.
        // Without this, an "@4917..." in the message is just plain text and nobody gets notified.
        const fromText = [...String(message).matchAll(/@(\d{8,15})(?=_|\b)/g)].map((m) => m[1]);
        const rawMentions = Array.isArray(mentions)
          ? mentions.filter(
              (item) => (typeof item === 'string' || typeof item === 'number') && item !== ''
            )
          : [];
        const mentionJids = [
          ...new Set(
            [...rawMentions, ...fromText].map((m) => getJid(String(m).trim())).filter(Boolean)
          ),
        ];
        const content = mentionJids.length
          ? { text: message, mentions: mentionJids }
          : { text: message };
        const sentMsg = await session.sock.sendMessage(jid, content, options);
        if (sentMsg && sentMsg.key?.id) {
          session.messageStore?.set(sentMsg.key.id, sentMsg);
        }
        trackSent(session, number, message);
        res.json({ status: 'sent', id: sentMsg?.key?.id || generateMessageID() });
      } catch (err) {
        trackFailure(session, req.body?.number, req.body?.message, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_image',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url, caption } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);

        let urlToUse = url;
        let validatedUrlObj = null;
        if (typeof urlToUse === 'string') {
          const safeUrl = validateSafeHttpUrl(urlToUse);
          if (!safeUrl) return res.status(400).json({ detail: 'Invalid or forbidden URL' });
          validatedUrlObj = new URL(safeUrl.cleanUrl);
          validatedUrlObj.search = new URL(urlToUse.trim()).search;
          urlToUse = validatedUrlObj.toString();
        }

        let imagePayload = { url: urlToUse };
        if (jid.endsWith('@newsletter') && validatedUrlObj) {
          const resp = await fetch(validatedUrlObj);
          if (!resp.ok) {
            const safeErrUrl = new URL(urlToUse);
            safeErrUrl.search = '';
            throw new Error(
              `Failed to fetch image from ${safeErrUrl.toString()}: ${resp.statusText}`
            );
          }
          const buf = Buffer.from(await resp.arrayBuffer());
          imagePayload = buf;
        }
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            image: imagePayload,
            caption: caption || '',
          },
          options
        );
        trackSent(session, number, `[Image] ${caption || ''}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Image] ${req.body?.caption || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_poll',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, name, question, options, selectableCount } = req.body;
        const pollTitle = name || question;
        if (!number || !pollTitle || !options || !Array.isArray(options)) {
          return res.status(400).json({ detail: 'Missing number, name, or options array' });
        }

        const cleanedOptions = options.map((opt) => String(opt).trim()).filter(Boolean);
        if (cleanedOptions.length < 2) {
          return res.status(400).json({
            detail:
              'WhatsApp polls require at least 2 voting options (maximum 12). If you need a single confirmation button, provide at least two distinct choices.',
          });
        }
        if (cleanedOptions.length > 12) {
          return res.status(400).json({
            detail: 'WhatsApp polls support a maximum of 12 options.',
          });
        }
        const uniqueSet = new Set(cleanedOptions);
        if (uniqueSet.size !== cleanedOptions.length) {
          return res.status(400).json({
            detail:
              'WhatsApp polls require unique voting options. Duplicate options are not supported by WhatsApp.',
          });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const sendOptions = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            poll: {
              name: pollTitle,
              values: cleanedOptions,
              selectableCount: selectableCount ?? 1,
            },
          },
          sendOptions
        );
        trackSent(session, number, `[Poll] ${pollTitle}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(
          session,
          req.body?.number,
          `[Poll] ${req.body?.name || req.body?.question || ''}`,
          err.message
        );
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_location',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, degreesLatitude, degreesLongitude, name, address } = req.body;
        if (!number || degreesLatitude == null || degreesLongitude == null) {
          return res.status(400).json({ detail: 'Missing number, latitude, or longitude' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            location: { degreesLatitude, degreesLongitude, name, address },
          },
          options
        );
        trackSent(
          session,
          number,
          `[Location] ${name || `${degreesLatitude},${degreesLongitude}`}`
        );
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Location] ${req.body?.name || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_event',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        // Accept both 'startTime' (direct API) and 'date' (stable integration v1.7.5)
        const {
          number,
          name,
          description,
          startTime,
          date,
          endTime,
          location,
          joinLink,
          isCanceled,
        } = req.body;
        if (!number || !name) return res.status(400).json({ detail: 'Missing number or name' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        // Normalise the start and end dates for Baileys (expects Date objects for startDate and endDate)
        const rawStart = startTime ?? date;
        const parseDate = (val) => {
          if (!val) return undefined;
          if (typeof val === 'number') {
            // Check if unix timestamp in seconds (< 10000000000) or milliseconds
            return new Date(val < 10000000000 ? val * 1000 : val);
          }
          const d = new Date(val);
          return isNaN(d.getTime()) ? undefined : d;
        };

        const startDate = parseDate(rawStart) || new Date();
        const endDate = parseDate(endTime);

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            event: {
              name,
              description: description || '',
              startDate,
              endDate,
              location: location
                ? typeof location === 'string'
                  ? { name: location }
                  : location
                : undefined,
              joinLink: joinLink || undefined,
              isCancelled: isCanceled ?? false,
            },
          },
          options
        );
        trackSent(session, number, `[Event] ${name}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Event] ${req.body?.name || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_buttons',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, text, buttons, footer } = req.body;
        if (!number || !text || !buttons)
          return res.status(400).json({ detail: 'Missing parameters' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        logger.warn(
          { recipient: number },
          '⚠️ WhatsApp has deprecated interactive buttons on standard Multi-Device web accounts. Mobile clients will likely render only plain text without buttons. Use /send_poll instead for interactive choices.'
        );
        const formattedButtons = buttons.map((b, i) => ({
          buttonId: b.id || `btn_${i}`,
          buttonText: { displayText: b.text || b.displayText },
          type: 1,
        }));
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            text,
            footer: footer || '',
            buttons: formattedButtons,
            headerType: 1,
          },
          options
        );
        trackSent(session, number, `[Buttons] ${text}`);
        res.json({
          status: 'sent',
          id: sentMsg?.key?.id,
          warning:
            'Interactive buttons are deprecated by WhatsApp for standard web accounts and may render only as plain text on client apps. Consider using send_poll.',
        });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Buttons] ${req.body?.text || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_document',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url, fileName, caption, mimetype, mimeType, mime_type } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const name = fileName || 'document';
        const resolvedMime =
          mimetype ||
          mimeType ||
          mime_type ||
          mime.lookup(name) ||
          mime.lookup(url) ||
          'application/octet-stream';

        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            document: { url },
            fileName: name,
            mimetype: resolvedMime,
            caption: caption || '',
          },
          options
        );
        trackSent(session, number, `[Document] ${name}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(
          session,
          req.body?.number,
          `[Document] ${req.body?.fileName || 'document'}`,
          err.message
        );
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_sticker',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            sticker: { url },
          },
          options
        );
        trackSent(session, number, `[Sticker]`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Sticker]`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_gif',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url, caption } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            video: { url },
            caption: caption || '',
            gifPlayback: true,
          },
          options
        );
        trackSent(session, number, `[GIF] ${caption || ''}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[GIF] ${req.body?.caption || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_video',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url, caption, gifPlayback, seconds } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            video: { url },
            ...(seconds ? { seconds: Number(seconds) } : {}),
            caption: caption || '',
            gifPlayback: !!gifPlayback,
          },
          options
        );
        trackSent(session, number, `[Video] ${caption || ''}`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Video] ${req.body?.caption || ''}`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/send_audio',
    authMiddleware,
    asyncHandler(async (req, res) => {
      let session;
      try {
        session = getReqSession(req);
        const { number, url, ptt, seconds } = req.body;
        if (!number || !url) return res.status(400).json({ detail: 'Missing number or url' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = await resolveTargetJid(session, number);
        const options = getSendOptions(session, jid, req.body);
        const sentMsg = await session.sock.sendMessage(
          jid,
          {
            audio: { url },
            ...(seconds ? { seconds: Number(seconds) } : {}),
            ptt: ptt || false,
            mimetype: 'audio/mp4',
          },
          options
        );
        trackSent(session, number, `[Audio]`);
        res.json({ status: 'sent', id: sentMsg?.key?.id });
      } catch (err) {
        trackFailure(session, req.body?.number, `[Audio]`, err.message);
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/revoke_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/edit_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/send_list',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/send_contact',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/send_reaction',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/star_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/unstar_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/pin_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/unpin_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/forward_message',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/send_status',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/chats/archive',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/chats/unarchive',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/chats/mute',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/chats/unmute',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/mark_as_unread',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.post(
    '/chats/clear',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.all(
    '/chats/delete',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );

  app.all(
    '/chats/messages',
    authMiddleware,
    asyncHandler(async (req, res) => {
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
    })
  );
}
