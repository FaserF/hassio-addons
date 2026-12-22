import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../store.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import {
  resolveCanonicalUserKey,
  resolveUserDisplayName,
  normalizeJid,
} from '../../../utils/security.js';
import { gt } from './translations.js';
import {
  pendingCaptchas,
  recentKickReasons,
  getWindowKey,
  cleanCaptchaInput,
  savePendingCaptcha,
  removePendingCaptchaFromStore,
  findPendingCaptcha,
  clearPendingCaptcha,
  isUserVerified,
  cleanupExpiredCaptchas,
} from './captcha_store.js';

export {
  pendingCaptchas,
  recentKickReasons,
  getWindowKey,
  cleanCaptchaInput,
  savePendingCaptcha,
  removePendingCaptchaFromStore,
  findPendingCaptcha,
  clearPendingCaptcha,
  isUserVerified,
  cleanupExpiredCaptchas,
};

/**
 * Restores pending captchas from disk upon server restart / reconnect and reschedules their expiration timers.
 */
export function restorePendingCaptchas(session) {
  try {
    const store = loadModerationStore();
    const saved = store.pending_captchas || {};
    const now = Date.now();
    let restoredCount = 0;
    let expiredCount = 0;

    for (const [key, obj] of Object.entries(saved)) {
      if (!obj || !obj.groupId || !obj.userId) continue;

      // If user is already verified, clean up and skip
      if (isUserVerified(obj.groupId, obj.userId, session)) {
        delete saved[key];
        continue;
      }

      const expiresAt = obj.expiresAt || obj.timestamp + (obj.timeoutSec || 120) * 1000;
      const remainingMs = expiresAt - now;

      if (remainingMs <= 0) {
        // Captcha expired during downtime
        delete saved[key];
        expiredCount++;
        continue;
      }

      const timeoutHandle = setTimeout(async () => {
        const pendingCheck = findPendingCaptcha(obj.groupId, obj.userId, session);
        if (!pendingCheck || isUserVerified(obj.groupId, obj.userId, session)) {
          clearPendingCaptcha(obj.groupId, obj.userId, session);
          return;
        }

        clearPendingCaptcha(obj.groupId, obj.userId, session);
        const groupConfig = getGroupModerationConfig(obj.groupId);
        const action = groupConfig?.greetings?.captcha_timeout_action || 'kick';
        const targetJid = obj.participantJid || `${obj.userId.replace(/\D/g, '')}@s.whatsapp.net`;

        if (action === 'kick' || action === 'remove') {
          try {
            await session?.sock?.groupParticipantsUpdate(obj.groupId, [targetJid], 'remove');
          } catch (_e) {
            /* ignore */
          }
        }
      }, remainingMs);
      if (timeoutHandle.unref) timeoutHandle.unref();

      pendingCaptchas.set(key, {
        answer: obj.answer,
        mode: obj.mode,
        timestamp: obj.timestamp,
        timeoutHandle,
        delivered: obj.delivered,
        participantJid: obj.participantJid,
        attempts: obj.attempts || 0,
        expiresAt,
      });
      restoredCount++;
    }

    if (expiredCount > 0) {
      saveModerationStore(store);
    }

    if (restoredCount > 0) {
      logger.info({ restoredCount }, '🛡️ Restored active pending captchas across server restart');
    }
  } catch (err) {
    logger.warn({ error: err.message }, 'Failed to restore pending captchas from disk');
  }
}

export function setUserCaptchaVerification(groupId, userId, verified, session = null) {
  const store = loadModerationStore();
  const config = getGroupModerationConfig(groupId);
  config.verified_users = config.verified_users || {};

  const cleanId = (userId || '').replace(/\D/g, '');
  const canonicalKey = resolveCanonicalUserKey(userId, session);

  const record = {
    verified: Boolean(verified),
    timestamp: Date.now(),
    mode: 'manual',
  };

  config.verified_users[userId] = record;
  if (cleanId) config.verified_users[cleanId] = record;
  if (canonicalKey) config.verified_users[canonicalKey] = record;

  if (verified) {
    const entry = findPendingCaptcha(groupId, userId, session);
    if (entry) {
      clearTimeout(entry.captchaObj.timeoutHandle);
      pendingCaptchas.delete(entry.key);
    }
  }

  store.groups[groupId] = config;
  saveModerationStore(store);
  return record;
}

export async function getGroupCaptchaUsers(groupId, session = null) {
  const config = getGroupModerationConfig(groupId);
  const verifiedMap = config.verified_users || {};

  let participants = [];
  if (session?.sock?.groupMetadata) {
    try {
      const meta = await session.sock.groupMetadata(groupId);
      participants = meta?.participants || [];
    } catch (e) {
      logger.debug(
        { error: e.message, groupId },
        'Failed to fetch group metadata for captcha users'
      );
    }
  }

  const result = [];
  const processedUserIds = new Set();

  for (const p of participants) {
    const pJid = p.id ? normalizeJid(p.id) : '';
    const pUser = pJid.split('@')[0];
    const cleanDigits = pUser.replace(/\D/g, '');
    const canonicalKey = resolveCanonicalUserKey(pJid, session);

    processedUserIds.add(pUser);
    if (cleanDigits) processedUserIds.add(cleanDigits);
    if (canonicalKey) processedUserIds.add(canonicalKey);

    const isCaptchaEnabled = Boolean(config.greetings?.captcha_enabled);
    const verRecord =
      verifiedMap[pUser] ||
      (cleanDigits ? verifiedMap[cleanDigits] : null) ||
      (canonicalKey ? verifiedMap[canonicalKey] : null);

    const pendingResult = findPendingCaptcha(groupId, pUser, session);
    const pendingObj = pendingResult?.captchaObj || null;

    const isVerified = verRecord
      ? Boolean(verRecord.verified)
      : isCaptchaEnabled
        ? false
        : !pendingObj;

    result.push({
      userId: pUser,
      jid: pJid,
      name: resolveUserDisplayName(pUser, session) || pUser,
      verified: isVerified,
      pending: Boolean(pendingObj),
      timestamp: verRecord?.timestamp || pendingObj?.timestamp || null,
      mode: verRecord?.mode || (pendingObj ? 'pending' : 'auto'),
      isAdmin: p.admin === 'admin' || p.admin === 'superadmin',
    });
  }

  for (const [uId, verRecord] of Object.entries(verifiedMap)) {
    if (!processedUserIds.has(uId)) {
      processedUserIds.add(uId);
      result.push({
        userId: uId,
        jid: uId.includes('@') ? uId : `${uId}@s.whatsapp.net`,
        name: resolveUserDisplayName(uId, session) || uId,
        verified: Boolean(verRecord?.verified),
        pending: false,
        timestamp: verRecord?.timestamp || null,
        mode: verRecord?.mode || 'manual',
        isAdmin: false,
      });
    }
  }

  return result;
}

/**
 * Handles incoming private (DM) messages to check if the sender is trying to resolve a pending Captcha
 * for any group where private captcha verification is enabled.
 */
export async function handlePrivateCaptchaMessage(session, event) {
  const userId = event.sender_number;
  const text = (event.content || '').trim();
  if (!userId || !text) return false;

  // Scan all pending captchas for an entry matching this user (by PN, LID, canonical key)
  let foundMatch = null;
  let targetGroupId = null;
  let targetKey = null;

  for (const [key, captchaObj] of pendingCaptchas.entries()) {
    const colonIdx = key.indexOf(':');
    if (colonIdx === -1) continue;
    const gId = key.slice(0, colonIdx);
    const storedUserId = key.slice(colonIdx + 1);

    const matchUser =
      storedUserId === userId ||
      storedUserId.replace(/\D/g, '') === userId.replace(/\D/g, '') ||
      resolveCanonicalUserKey(storedUserId, session) === resolveCanonicalUserKey(userId, session);

    if (matchUser) {
      foundMatch = captchaObj;
      targetGroupId = gId;
      targetKey = key;
      break;
    }
  }

  if (!foundMatch || !targetGroupId) return false;

  const cleanAnswer = String(foundMatch.answer || '')
    .trim()
    .toLowerCase();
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
    clearTimeout(foundMatch.timeoutHandle);
    pendingCaptchas.delete(targetKey);
    const cleanUserDigits = userId.replace(/\D/g, '');
    if (cleanUserDigits) pendingCaptchas.delete(`${targetGroupId}:${cleanUserDigits}`);
    const userCanonical = resolveCanonicalUserKey(userId, session);
    if (userCanonical) pendingCaptchas.delete(`${targetGroupId}:${userCanonical}`);
    const participantUser = userId.split('@')[0];
    if (participantUser) pendingCaptchas.delete(`${targetGroupId}:${participantUser}`);
    if (foundMatch.captchaObj?.participantJid) {
      pendingCaptchas.delete(`${targetGroupId}:${foundMatch.captchaObj.participantJid}`);
      const partUser = foundMatch.captchaObj.participantJid.split('@')[0];
      if (partUser) pendingCaptchas.delete(`${targetGroupId}:${partUser}`);
    }

    const store = loadModerationStore();
    const config = getGroupModerationConfig(targetGroupId);
    const verRecord = { verified: true, timestamp: Date.now(), mode: 'auto' };

    config.verified_users = config.verified_users || {};
    config.verified_users[userId] = verRecord;
    const storedUserVal = targetKey.slice(targetKey.indexOf(':') + 1);
    if (storedUserVal) config.verified_users[storedUserVal] = verRecord;
    const cleanId = userId.replace(/\D/g, '');
    if (cleanId) config.verified_users[cleanId] = verRecord;
    const canonical = resolveCanonicalUserKey(userId, session);
    if (canonical) config.verified_users[canonical] = verRecord;
    if (foundMatch.participantJid) {
      const pUser = foundMatch.participantJid.split('@')[0];
      if (pUser) config.verified_users[pUser] = verRecord;
    }

    store.groups[targetGroupId] = config;
    saveModerationStore(store);

    let groupSubject = targetGroupId.split('@')[0];
    if (session?.sock?.groupMetadata) {
      try {
        const meta = await session.sock.groupMetadata(targetGroupId);
        if (meta?.subject) groupSubject = meta.subject;
      } catch (_e) {
        /* ignore */
      }
    }

    const confirmText = `✅ *Captcha Verified!*\n\nYou have been successfully verified for *${groupSubject}*. You can now post messages in the group.`;
    const dmJid = `${userId.replace(/\D/g, '')}@s.whatsapp.net`;
    try {
      await session.sock.sendMessage(dmJid, { text: confirmText });
    } catch (_e) {
      /* ignore */
    }

    // Also send brief notification into group
    try {
      const userLabel = resolveUserDisplayName(userId, session, config.greetings);
      await reply(session, targetGroupId, {
        text: gt(config, 'bot_replies.captcha_verified_via_dm', { user: userLabel }),
        mentions: [`${userId.replace(/\D/g, '')}@s.whatsapp.net`],
      });
    } catch (_e) {
      /* ignore */
    }

    return true;
  }

  return false;
}
