import { authMiddleware, anyAuthMiddleware, apiLimiter } from '../../middleware.js';
import { getReqSession } from '../../session.js';
import { getJid } from '../../utils/jid.js';
import { ensureConnected, asyncHandler } from './helpers.js';

export function normalizeGroupParticipants(participants = []) {
  if (!Array.isArray(participants)) return [];
  return participants.map((p) => {
    const rawId = String(p?.id || '');
    const jid = String(p?.jid || (rawId.endsWith('@s.whatsapp.net') ? rawId : '') || rawId);
    const lid = p?.lid ? String(p.lid) : rawId.endsWith('@lid') ? rawId : null;
    const phoneSource = String(p?.phoneNumber || (jid.endsWith('@s.whatsapp.net') ? jid : ''));
    const phone = phoneSource ? phoneSource.split(':')[0].split('@')[0] : null;
    const adminRole = p?.admin || null;
    return {
      id: rawId,
      jid,
      lid,
      phone,
      admin: adminRole,
      isAdmin: adminRole === 'admin' || adminRole === 'superadmin',
      isSuperAdmin: adminRole === 'superadmin',
    };
  });
}

export function registerGroupRoutes(app) {
  app.post(
    '/groups/create',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { subject, participants } = req.body;
        if (
          !subject ||
          !participants ||
          !Array.isArray(participants) ||
          participants.length === 0
        ) {
          return res.status(400).json({
            detail: 'Missing subject or participants array (at least 1 participant required)',
          });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const formattedParticipants = participants.map((p) => getJid(p));
        const group = await session.sock.groupCreate(subject, formattedParticipants);
        res.json({ status: 'created', group });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  const handleGetGroupParticipants = asyncHandler(async (req, res) => {
    try {
      const session = getReqSession(req);
      const number = req.params?.jid || req.body?.number || req.query?.number || req.query?.jid;
      if (!number) return res.status(400).json({ detail: 'Missing group number/jid' });

      const connected = await ensureConnected(session);
      if (!connected) return res.status(503).json({ detail: 'Not connected' });

      const jid = getJid(number);
      const metadata = await session.sock.groupMetadata(jid);
      const participants = normalizeGroupParticipants(metadata?.participants);
      res.json({
        jid: metadata?.id || jid,
        subject: metadata?.subject || '',
        count: participants.length,
        participants,
      });
    } catch (err) {
      res.status(500).json({ detail: err.message });
    }
  });

  app.get('/groups/:jid/participants', authMiddleware, handleGetGroupParticipants);
  app.all('/groups/participants', authMiddleware, handleGetGroupParticipants);

  app.all(
    '/groups/info',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const number = req.body?.number || req.query?.number || req.query?.jid;
        if (!number) return res.status(400).json({ detail: 'Missing group number/jid' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const metadata = await session.sock.groupMetadata(jid);
        res.json(metadata);
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/participants/add',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, participants } = req.body;
        if (!number || !participants || !Array.isArray(participants)) {
          return res.status(400).json({ detail: 'Missing number or participants array' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const formattedParticipants = participants.map((p) => getJid(p));
        const result = await session.sock.groupParticipantsUpdate(
          jid,
          formattedParticipants,
          'add'
        );
        // Baileys returns [{ jid, status: '200'|'403'|'408'|'500'|... }]
        const failed = Array.isArray(result)
          ? result.filter((r) => !['200', '201'].includes(String(r?.status || '')))
          : [];
        if (failed.length > 0) {
          const statusCode = String(failed[0]?.status || '');
          if (statusCode === '403' || statusCode === '500') {
            return res.status(403).json({
              detail:
                'Bot is not a group admin or WhatsApp rejected the action. Make the bot a group admin first.',
              result,
            });
          }
          return res.status(400).json({ detail: `WhatsApp returned status ${statusCode}`, result });
        }
        res.json({ status: 'updated', result });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/participants/remove',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, participants } = req.body;
        if (!number || !participants || !Array.isArray(participants)) {
          return res.status(400).json({ detail: 'Missing number or participants array' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const formattedParticipants = participants.map((p) => getJid(p));
        const result = await session.sock.groupParticipantsUpdate(
          jid,
          formattedParticipants,
          'remove'
        );
        const failed = Array.isArray(result)
          ? result.filter((r) => !['200', '201'].includes(String(r?.status || '')))
          : [];
        if (failed.length > 0) {
          const statusCode = String(failed[0]?.status || '');
          if (statusCode === '403' || statusCode === '500') {
            return res.status(403).json({
              detail:
                'Bot is not a group admin or WhatsApp rejected the removal. Make the bot a group admin first.',
              result,
            });
          }
          return res.status(400).json({ detail: `WhatsApp returned status ${statusCode}`, result });
        }
        res.json({ status: 'updated', result });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/participants/promote',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, participants } = req.body;
        if (!number || !participants || !Array.isArray(participants)) {
          return res.status(400).json({ detail: 'Missing number or participants array' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const formattedParticipants = participants.map((p) => getJid(p));
        const result = await session.sock.groupParticipantsUpdate(
          jid,
          formattedParticipants,
          'promote'
        );
        const failed = Array.isArray(result)
          ? result.filter((r) => !['200', '201'].includes(String(r?.status || '')))
          : [];
        if (failed.length > 0) {
          const statusCode = String(failed[0]?.status || '');
          if (statusCode === '403' || statusCode === '500') {
            return res.status(403).json({
              detail:
                'Bot is not a group admin or WhatsApp rejected the promotion. Make the bot a group admin first.',
              result,
            });
          }
          return res.status(400).json({ detail: `WhatsApp returned status ${statusCode}`, result });
        }
        res.json({ status: 'promoted', result });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/participants/demote',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, participants } = req.body;
        if (!number || !participants || !Array.isArray(participants)) {
          return res.status(400).json({ detail: 'Missing number or participants array' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const formattedParticipants = participants.map((p) => getJid(p));
        const result = await session.sock.groupParticipantsUpdate(
          jid,
          formattedParticipants,
          'demote'
        );
        const failed = Array.isArray(result)
          ? result.filter((r) => !['200', '201'].includes(String(r?.status || '')))
          : [];
        if (failed.length > 0) {
          const statusCode = String(failed[0]?.status || '');
          if (statusCode === '403' || statusCode === '500') {
            return res.status(403).json({
              detail:
                'Bot is not a group admin or WhatsApp rejected the demotion. Make the bot a group admin first.',
              result,
            });
          }
          return res.status(400).json({ detail: `WhatsApp returned status ${statusCode}`, result });
        }
        res.json({ status: 'demoted', result });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/leave',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number } = req.body;
        if (!number) return res.status(400).json({ detail: 'Missing number' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        await session.sock.groupLeave(jid);
        res.json({ status: 'left', jid });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/subject',
    apiLimiter,
    anyAuthMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, subject } = req.body;
        if (!number || !subject)
          return res.status(400).json({ detail: 'Missing number or subject' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        await session.sock.groupUpdateSubject(jid, subject);
        res.json({ status: 'subject_updated', jid, subject });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/picture',
    apiLimiter,
    anyAuthMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, jid: reqJid, picture } = req.body;
        const targetNumber = number || reqJid;
        if (!targetNumber || !picture) {
          return res.status(400).json({ detail: 'Missing number/jid or picture data' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(targetNumber);
        let imgBuffer;
        if (typeof picture === 'string' && picture.startsWith('data:')) {
          const base64Data = picture.replace(/^data:image\/\w+;base64,/, '');
          imgBuffer = Buffer.from(base64Data, 'base64');
        } else if (typeof picture === 'string') {
          imgBuffer = Buffer.from(picture, 'base64');
        } else if (Buffer.isBuffer(picture)) {
          imgBuffer = picture;
        } else {
          return res.status(400).json({ detail: 'Invalid picture format' });
        }

        await session.sock.updateProfilePicture(jid, imgBuffer);
        res.json({ status: 'picture_updated', jid });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/description',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, description } = req.body;
        if (!number || description == null) {
          return res.status(400).json({ detail: 'Missing number or description' });
        }

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        await session.sock.groupUpdateDescription(jid, description);
        res.json({ status: 'description_updated', jid });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/settings',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number, announce, locked } = req.body;
        if (!number) return res.status(400).json({ detail: 'Missing number' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        if (announce !== undefined) {
          await session.sock.groupSettingUpdate(
            jid,
            announce ? 'announcement' : 'not_announcement'
          );
        }
        if (locked !== undefined) {
          await session.sock.groupSettingUpdate(jid, locked ? 'locked' : 'unlocked');
        }
        res.json({ status: 'settings_updated', jid });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.all(
    '/groups/invite_code',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const number = req.body?.number || req.query?.number || req.query?.jid;
        if (!number) return res.status(400).json({ detail: 'Missing group number/jid' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const code = await session.sock.groupInviteCode(jid);
        res.json({ code, link: `https://chat.whatsapp.com/${code}` });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/revoke_invite',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { number } = req.body;
        if (!number) return res.status(400).json({ detail: 'Missing number' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const jid = getJid(number);
        const code = await session.sock.groupRevokeInvite(jid);
        res.json({ status: 'revoked', code, link: `https://chat.whatsapp.com/${code}` });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );

  app.post(
    '/groups/join',
    authMiddleware,
    asyncHandler(async (req, res) => {
      try {
        const session = getReqSession(req);
        const { code } = req.body;
        if (!code) return res.status(400).json({ detail: 'Missing invite code' });

        const connected = await ensureConnected(session);
        if (!connected) return res.status(503).json({ detail: 'Not connected' });

        const cleanCode = code.replace('https://chat.whatsapp.com/', '').trim();
        const groupId = await session.sock.groupAcceptInvite(cleanCode);
        res.json({ status: 'joined', groupId });
      } catch (err) {
        res.status(500).json({ detail: err.message });
      }
    })
  );
}
