import mime from 'mime-types';
import { getReqSession } from '../../../session.js';
import { trackSent, trackFailure } from '../../../whatsapp/actions.js';
import { ensureConnected, getSendOptions, resolveTargetJid } from '../helpers.js';

export async function handleSendDocument(req, res) {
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
}

export async function handleSendSticker(req, res) {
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
}

export async function handleSendGif(req, res) {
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
}

export async function handleSendVideo(req, res) {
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
}

export async function handleSendAudio(req, res) {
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
}
