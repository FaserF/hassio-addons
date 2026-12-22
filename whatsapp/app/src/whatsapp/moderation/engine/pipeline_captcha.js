import { saveModerationStore } from '../store.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { gt } from './translations.js';
import { executePenalty } from './penalties.js';
import {
  findPendingCaptcha,
  clearPendingCaptcha,
  recentKickReasons,
  isUserVerified,
  cleanCaptchaInput,
  pendingCaptchas,
  getWindowKey,
} from './captcha.js';
import { resolveCanonicalUserKey } from '../../../utils/security.js';

const _captchaReminderCooldowns = new Map();

export async function handleGroupCaptchaCheck({
  session,
  groupId,
  userId,
  text,
  rawMsg,
  store,
  config,
}) {
  const verified = isUserVerified(groupId, userId, session, rawMsg);
  if (verified) return { handled: false };

  const captchaEntry = findPendingCaptcha(groupId, userId, session, rawMsg);
  let expectedUpper = '';

  if (captchaEntry) {
    const { key: captchaKey, captchaObj } = captchaEntry;
    const cleanAnswer = String(captchaObj.answer || '')
      .trim()
      .toLowerCase();
    expectedUpper = String(captchaObj.answer || '').toUpperCase();

    const rawInput = text.trim().toLowerCase();
    const cleanInput = cleanCaptchaInput(text);
    const words = text.split(/\s+/).map((w) => cleanCaptchaInput(w));
    const noFormatText = text.toLowerCase().replace(/[*_~`'"\s]/g, '');

    const isMatch =
      rawInput === cleanAnswer ||
      cleanInput === cleanAnswer ||
      words.includes(cleanAnswer) ||
      noFormatText === cleanAnswer;

    if (isMatch) {
      clearTimeout(captchaObj.timeoutHandle);
      pendingCaptchas.delete(captchaKey);

      try {
        const verRecord = { verified: true, timestamp: Date.now(), mode: 'auto' };
        config.verified_users = config.verified_users || {};
        config.verified_users[userId] = verRecord;
        const cleanId = userId.replace(/\D/g, '');
        if (cleanId) config.verified_users[cleanId] = verRecord;
        const canonical = resolveCanonicalUserKey(userId, session);
        if (canonical) config.verified_users[canonical] = verRecord;
        store.groups[groupId] = config;
        saveModerationStore(store);
      } catch (storeErr) {
        logger.warn({ error: storeErr.message }, 'Failed to record captcha verification');
      }

      let groupName = groupId.split('@')[0];
      if (session?.sock?.groupMetadata) {
        try {
          const meta = await session.sock.groupMetadata(groupId);
          if (meta?.subject) groupName = meta.subject;
        } catch (_e) {}
      }

      const captchaTargetMode = config.greetings?.captcha_target || 'private';
      const userPhoneJid = `${userId.replace(/\D/g, '')}@s.whatsapp.net`;
      const confirmText = gt(config, 'bot_replies.captcha_verified_full', { group: groupName });

      if (captchaTargetMode === 'private') {
        let dmSent = false;
        try {
          await session.sock.sendMessage(userPhoneJid, { text: confirmText });
          dmSent = true;
        } catch (_err) {}

        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.captcha_verified_dm', { user: userId }),
            mentions: [`${userId}@s.whatsapp.net`],
          },
          rawMsg
        );

        if (!dmSent) {
          await reply(
            session,
            groupId,
            { text: `@${userId} ${confirmText}`, mentions: [`${userId}@s.whatsapp.net`] },
            rawMsg
          );
        }
      } else {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.captcha_verified_group', { user: userId }),
            mentions: [`${userId}@s.whatsapp.net`],
          },
          rawMsg
        );
      }
      return { handled: true }; // Captcha solved, consume message
    }

    // Increment failed attempts counter
    captchaObj.attempts = (captchaObj.attempts || 0) + 1;
    if (captchaObj.attempts >= 3) {
      logger.warn(
        { groupId, userId, attempts: captchaObj.attempts },
        '🚫 Captcha failed 3 times — executing kick penalty'
      );
      clearPendingCaptcha(groupId, userId, session);
      const kickReason = {
        reason: gt(config, 'bot_replies.captcha_failed_attempts'),
        expires: Date.now() + 120000,
      };
      recentKickReasons.set(getWindowKey(groupId, userId), kickReason);
      const cleanDigits = userId.replace(/\D/g, '');
      if (cleanDigits) recentKickReasons.set(getWindowKey(groupId, cleanDigits), kickReason);

      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (_e) {}
      }
      await executePenalty(session, groupId, userId, 'kick', 'Captcha failed 3 times', rawMsg);
      return { handled: true };
    }
  }

  // Delete message from unverified user
  if (rawMsg?.key?.id) {
    try {
      await session.sock.sendMessage(groupId, { delete: rawMsg.key });
    } catch (e) {}
  }

  logger.info({ groupId, userId, text }, 'Blocked message from unverified user');

  // Rate limit reminders: at most 1 reminder per 5 seconds per user
  const remKey = `${groupId}:${userId}`;
  const now = Date.now();
  const lastReminder = _captchaReminderCooldowns.get(remKey) || 0;
  if (now - lastReminder > 5000) {
    _captchaReminderCooldowns.set(remKey, now);
    const reminderText = expectedUpper
      ? gt(config, 'bot_replies.captcha_reminder_pending', {
          user: userId,
          code: expectedUpper,
        })
      : gt(config, 'bot_replies.captcha_reminder_required', { user: userId });

    await reply(
      session,
      groupId,
      {
        text: reminderText,
        mentions: [`${userId}@s.whatsapp.net`],
      },
      rawMsg
    );
  }

  return { handled: true }; // Consume message completely: no STT, no translation, no command execution
}
