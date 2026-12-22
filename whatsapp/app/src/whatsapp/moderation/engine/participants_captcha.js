import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import {
  resolveCanonicalUserKey,
  resolveUserDisplayName,
  normalizeJid,
  isSameUser,
} from '../../../utils/security.js';
import { gt } from './translations.js';
import { formatDuration } from '../../../utils/format.js';
import { executePenalty } from './penalties.js';
import {
  findPendingCaptcha,
  clearPendingCaptcha,
  savePendingCaptcha,
  isUserVerified,
  recentKickReasons,
  getWindowKey,
  pendingCaptchas,
} from './captcha.js';

export function createAndScheduleJoinCaptcha({
  session,
  groupId,
  userId,
  cleanDigits,
  participantJid,
  action,
  update,
  config,
  rawMsg,
}) {
  const mode = config.greetings.captcha_mode || 'math';
  const author = update.author || update.actor || null;
  const isSelfJoin =
    !author ||
    action === 'invite' ||
    action === 'join' ||
    isSameUser(author, participantJid, session) ||
    isSameUser(author, userId, session);
  const timeoutSec = isSelfJoin
    ? config.greetings?.captcha_timeout_join_seconds ||
      config.greetings?.captcha_timeout_seconds ||
      120
    : config.greetings?.captcha_timeout_added_seconds || 600;
  const timeoutFormatted = formatDuration(timeoutSec * 1000);

  let answer;
  let captchaSection;

  if (mode === 'math') {
    const n1 = Math.floor(Math.random() * 12) + 1;
    const n2 = Math.floor(Math.random() * 12) + 1;
    const op = Math.random() > 0.5 ? '+' : '*';
    answer = op === '+' ? String(n1 + n2) : String(n1 * n2);
    captchaSection = gt(config, 'bot_replies.captcha_challenge_math', {
      n1,
      op,
      n2,
      timeout: timeoutFormatted,
    });
  } else if (mode === 'text' || mode === 'code') {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    answer = code.toLowerCase();
    captchaSection = gt(config, 'bot_replies.captcha_challenge_code', {
      code,
      timeout: timeoutFormatted,
    });
  } else {
    // Default / Button fallback
    const n1 = Math.floor(Math.random() * 9) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    answer = String(n1 + n2);
    captchaSection = gt(config, 'bot_replies.captcha_challenge_math_simple', {
      n1,
      n2,
      timeout: timeoutFormatted,
    });
  }

  // Clear any pre-existing pending Captcha and its timeout handle for this user
  clearPendingCaptcha(groupId, userId, session);
  clearPendingCaptcha(groupId, participantJid, session);

  const captchaKey = getWindowKey(groupId, userId);
  const mentionJid = normalizeJid(participantJid).replace(/@lid$/, '@s.whatsapp.net');

  const timeoutHandle = setTimeout(async () => {
    // Check if user is verified before executing removal
    const pendingCheck =
      findPendingCaptcha(groupId, userId, session) ||
      findPendingCaptcha(groupId, participantJid, session);
    if (
      !pendingCheck ||
      isUserVerified(groupId, userId, session) ||
      isUserVerified(groupId, participantJid, session)
    ) {
      clearPendingCaptcha(groupId, userId, session);
      return;
    }

    // Check if user is a WhatsApp Group Admin — Group Admins are exempt from Captcha kick timeout!
    let userIsAdmin = false;

    // Live check against Baileys group metadata if available
    if (!userIsAdmin && session?.sock?.groupMetadata) {
      try {
        const meta = await session.sock.groupMetadata(groupId);
        const tid = participantJid.split('@')[0].replace(/\D/g, '');
        let resolvedTid = tid;
        if (participantJid.endsWith('@lid') && session.contactCache) {
          for (const c of session.contactCache.values()) {
            const cLid = c.lid ? normalizeJid(c.lid) : '';
            const cId = c.id ? normalizeJid(c.id) : '';
            if (cLid === normalizeJid(participantJid) || cId === normalizeJid(participantJid)) {
              const pnDigits = (cId || cLid).split('@')[0].replace(/\D/g, '');
              if (pnDigits) {
                resolvedTid = pnDigits;
                break;
              }
            }
          }
        }

        const p = meta?.participants?.find((part) => {
          const pid = part.id ? part.id.split('@')[0].replace(/\D/g, '') : '';
          return pid === tid || pid === resolvedTid || part.id === participantJid;
        });
        if (p && (p.admin === 'admin' || p.admin === 'superadmin')) {
          userIsAdmin = true;
        }
      } catch (metaErr) {
        logger.debug(
          { error: metaErr.message },
          'Failed to fetch live group metadata for captcha admin check'
        );
      }
    }

    if (userIsAdmin) {
      clearPendingCaptcha(groupId, userId, session);
      logger.info({ groupId, userId }, '🛡️ User is an admin, skipping Captcha timeout kick');
      return;
    }

    // Retrieve pending challenge info to verify if challenge was delivered
    const pendingEntry =
      findPendingCaptcha(groupId, userId, session) ||
      findPendingCaptcha(groupId, participantJid, session);
    if (!pendingEntry?.captchaObj?.delivered) {
      clearPendingCaptcha(groupId, userId, session);
      logger.warn(
        { groupId, userId },
        '⚠️ Skipping Captcha timeout kick because challenge message delivery was not confirmed.'
      );
      return;
    }

    clearPendingCaptcha(groupId, userId, session);
    const userLabel = resolveUserDisplayName(userId, session);

    // Record kick reason so goodbye message can display it
    const recObj = {
      reason: '⏱️ Removed — Captcha verification timed out',
      expires: Date.now() + 120000,
    };
    recentKickReasons.set(getWindowKey(groupId, userId), recObj);
    if (cleanDigits) recentKickReasons.set(getWindowKey(groupId, cleanDigits), recObj);
    const recCanonical = resolveCanonicalUserKey(userId, session);
    if (recCanonical) recentKickReasons.set(getWindowKey(groupId, recCanonical), recObj);

    await reply(
      session,
      groupId,
      {
        text: gt(config, 'bot_replies.captcha_timeout', { user: userLabel }),
        mentions: [mentionJid],
      },
      rawMsg
    );
    await executePenalty(session, groupId, userId, 'kick', 'Captcha verification timeout', rawMsg);
  }, timeoutSec * 1000);
  if (timeoutHandle.unref) timeoutHandle.unref();

  const captchaObj = {
    answer,
    mode,
    timeoutHandle,
    timestamp: Date.now(),
    delivered: false,
    participantJid,
    expiresAt: Date.now() + timeoutSec * 1000,
  };
  pendingCaptchas.set(captchaKey, captchaObj);
  if (cleanDigits) pendingCaptchas.set(getWindowKey(groupId, cleanDigits), captchaObj);
  const participantUser = participantJid.split('@')[0];
  if (participantUser) pendingCaptchas.set(getWindowKey(groupId, participantUser), captchaObj);
  const canonicalPhoneKeyVal = resolveCanonicalUserKey(participantJid, session);
  if (canonicalPhoneKeyVal)
    pendingCaptchas.set(getWindowKey(groupId, canonicalPhoneKeyVal), captchaObj);

  savePendingCaptcha(groupId, userId, {
    participantJid,
    answer,
    mode,
    timestamp: Date.now(),
    timeoutSec,
    expiresAt: Date.now() + timeoutSec * 1000,
  });

  return captchaSection;
}

export async function deliverWelcomeAndCaptcha({
  session,
  groupId,
  userId,
  participantJid,
  groupMeta,
  config,
  isCaptchaEnabled,
  fullText,
  rawMsg,
}) {
  const canonicalPhoneKey = resolveCanonicalUserKey(participantJid, session);
  const isLidDigits = (canonicalPhoneKey || '').startsWith('1576');
  const phoneJid =
    !isLidDigits && canonicalPhoneKey
      ? `${canonicalPhoneKey}@s.whatsapp.net`
      : normalizeJid(participantJid).replace(/@lid$/, '@s.whatsapp.net');
  const targetPrivateJid =
    phoneJid.includes('1576') && !phoneJid.includes('@s.whatsapp.net')
      ? null
      : phoneJid.replace(/@lid$/, '@s.whatsapp.net');
  const mentionJid = targetPrivateJid || normalizeJid(participantJid);

  const welcomeTargetMode =
    config.greetings?.welcome_target || config.greetings?.captcha_target || 'private';
  const targetMode = isCaptchaEnabled
    ? config.greetings?.captcha_target || 'private'
    : welcomeTargetMode;
  let sentViaDM = false;

  // Attempt sending Welcome & Captcha via Private DM if configured as 'private'
  if (targetMode === 'private' && targetPrivateJid) {
    try {
      await reply(session, targetPrivateJid, {
        text: gt(config, 'bot_replies.welcome_group_info', {
          group: groupMeta?.subject || 'Group',
          text: fullText,
        }),
      });
      sentViaDM = true; // Only mark as sent if the DM actually succeeded
    } catch (dmErr) {
      logger.info(
        { error: dmErr.message, targetPrivateJid },
        'Private DM delivery failed, falling back to group'
      );
    }
  }

  // Send into Group if targetMode is 'group' OR if Private DM delivery failed (fallback)
  if (!sentViaDM) {
    const groupNotice =
      targetMode === 'private' && isCaptchaEnabled
        ? `⚠️ _Direct message to ${resolveUserDisplayName(userId, session)} could not be delivered. Please verify here in the group:_\n\n${fullText}`
        : fullText;

    await reply(
      session,
      groupId,
      {
        text: groupNotice,
        mentions: [mentionJid],
      },
      rawMsg
    );
  }

  // Update pending captcha delivered state for all variant keys
  if (isCaptchaEnabled) {
    const entry = findPendingCaptcha(groupId, userId, session);
    if (entry?.captchaObj) entry.captchaObj.delivered = true;
  }
}
