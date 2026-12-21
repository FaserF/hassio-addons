import { logger } from '../../../logger.js';
import { getReqSession } from '../../../session.js';
import { getJid } from '../../../utils/jid.js';
import { trackSent, trackFailure } from '../../../whatsapp/actions.js';
import { ensureConnected, getSendOptions, resolveTargetJid } from '../helpers.js';
import { generateMessageID, validateSafeHttpUrl } from '../../../utils/security.js';

export async function handleSendMessage(req, res) {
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
}

export async function handleSendImage(req, res) {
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
}

export async function handleSendPoll(req, res) {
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
}

export async function handleSendLocation(req, res) {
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
}

export async function handleSendEvent(req, res) {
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
}

export async function handleSendButtons(req, res) {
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
}
