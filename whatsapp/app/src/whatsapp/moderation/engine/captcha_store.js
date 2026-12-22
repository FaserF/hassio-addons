import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../store.js';
import { logger } from '../../../logger.js';
import { resolveCanonicalUserKey, isSameUser } from '../../../utils/security.js';

export const pendingCaptchas = new Map(); // key: groupId:userId -> { answer, mode, timeoutHandle, timestamp, delivered, participantJid, attempts, expiresAt }
export const recentKickReasons = new Map(); // key: groupId:userId -> { reason, expires }

export function getWindowKey(groupId, userId) {
  return `${groupId}:${userId}`;
}

/**
 * Normalizes input string for Captcha comparisons by removing surrounding WhatsApp formatting
 * (*, _, ~, `, ', ", whitespace, emojis/symbols like 👉, etc.) and trailing punctuation.
 */
export function cleanCaptchaInput(text) {
  if (!text) return '';
  let str = String(text).trim();
  str = str.replace(/^[*_~`'"\s:👉]+|[*_~`'"\s:!.]+$|/gu, '');
  const alphanumericOnly = str.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
  if (alphanumericOnly) {
    return alphanumericOnly.toLowerCase();
  }
  return str.toLowerCase();
}

/**
 * Saves a pending captcha entry to the persistent moderation store so it survives addon/server restarts.
 */
export function savePendingCaptcha(groupId, userId, data) {
  try {
    const store = loadModerationStore();
    if (!store.pending_captchas) store.pending_captchas = {};
    const key = getWindowKey(groupId, userId);
    store.pending_captchas[key] = {
      groupId,
      userId,
      participantJid: data.participantJid,
      answer: data.answer,
      mode: data.mode,
      timestamp: data.timestamp || Date.now(),
      timeoutSec: data.timeoutSec || 120,
      expiresAt: data.expiresAt || Date.now() + (data.timeoutSec || 120) * 1000,
      attempts: data.attempts || 0,
      delivered: Boolean(data.delivered),
    };
    saveModerationStore(store);
  } catch (err) {
    logger.warn(
      { error: err.message, groupId, userId },
      'Failed to persist pending captcha to store'
    );
  }
}

/**
 * Removes a pending captcha from the persistent moderation store.
 */
export function removePendingCaptchaFromStore(groupId, userId) {
  try {
    const store = loadModerationStore();
    if (!store.pending_captchas) return;
    const key = getWindowKey(groupId, userId);
    const cleanDigits = userId ? userId.replace(/\D/g, '') : '';
    let deleted = false;
    if (store.pending_captchas[key]) {
      delete store.pending_captchas[key];
      deleted = true;
    }
    if (cleanDigits) {
      const key2 = getWindowKey(groupId, cleanDigits);
      if (store.pending_captchas[key2]) {
        delete store.pending_captchas[key2];
        deleted = true;
      }
    }
    if (deleted) {
      saveModerationStore(store);
    }
  } catch (err) {
    logger.warn(
      { error: err.message, groupId, userId },
      'Failed to remove pending captcha from store'
    );
  }
}

/**
 * Finds a pending captcha entry matching the given groupId and user identifiers (PN, LID, canonical key, alt JIDs).
 */
export function findPendingCaptcha(groupId, userId, session = null, rawMsg = null) {
  if (!groupId || !userId) return null;

  // 1. Direct lookup
  const key1 = getWindowKey(groupId, userId);
  if (pendingCaptchas.has(key1)) {
    return { key: key1, captchaObj: pendingCaptchas.get(key1) };
  }

  // 2. Lookup by clean digits
  const cleanDigits = userId.replace(/\D/g, '');
  if (cleanDigits && cleanDigits !== userId) {
    const key2 = getWindowKey(groupId, cleanDigits);
    if (pendingCaptchas.has(key2)) {
      return { key: key2, captchaObj: pendingCaptchas.get(key2) };
    }
  }

  // 3. Lookup by canonical user key (LID <-> PN mapping)
  const canonicalKey = resolveCanonicalUserKey(userId, session);
  if (canonicalKey && canonicalKey !== userId && canonicalKey !== cleanDigits) {
    const key3 = getWindowKey(groupId, canonicalKey);
    if (pendingCaptchas.has(key3)) {
      return { key: key3, captchaObj: pendingCaptchas.get(key3) };
    }
  }

  // 4. Lookup using participant / participantAlt from raw message
  const rawParticipant = rawMsg?.key?.participant || rawMsg?.participant;
  if (rawParticipant) {
    const pUser = rawParticipant.split('@')[0];
    const pKey = getWindowKey(groupId, pUser);
    if (pendingCaptchas.has(pKey)) {
      return { key: pKey, captchaObj: pendingCaptchas.get(pKey) };
    }
  }
  const participantAlt = rawMsg?.key?.participantAlt;
  if (participantAlt) {
    const altUser = participantAlt.split('@')[0];
    const altKey = getWindowKey(groupId, altUser);
    if (pendingCaptchas.has(altKey)) {
      return { key: altKey, captchaObj: pendingCaptchas.get(altKey) };
    }
  }

  // 5. Fallback scan entries for this groupId
  const prefix = `${groupId}:`;
  for (const [key, captchaObj] of pendingCaptchas.entries()) {
    if (key.startsWith(prefix)) {
      const storedUserId = key.slice(prefix.length);
      const storedClean = storedUserId.replace(/\D/g, '');
      if (
        storedUserId === userId ||
        (cleanDigits && storedClean === cleanDigits) ||
        (canonicalKey && resolveCanonicalUserKey(storedUserId, session) === canonicalKey)
      ) {
        return { key, captchaObj };
      }
    }
  }

  return null;
}

/**
 * Clears and removes a pending captcha and its timeout timer for a given user in a group.
 */
export function clearPendingCaptcha(groupId, userId, session = null) {
  if (!groupId || !userId) return;
  const entry = findPendingCaptcha(groupId, userId, session);
  if (entry && entry.captchaObj) {
    if (entry.captchaObj.timeoutHandle) {
      clearTimeout(entry.captchaObj.timeoutHandle);
    }
    for (const [k, obj] of pendingCaptchas.entries()) {
      if (obj === entry.captchaObj) {
        pendingCaptchas.delete(k);
      }
    }
  }
  removePendingCaptchaFromStore(groupId, userId);
}

export function isUserVerified(groupId, userId, session = null, _rawMsg = null) {
  if (!groupId || !userId) return false;
  const config = getGroupModerationConfig(groupId);
  const verifiedUsers = config.verified_users || {};

  // 1. Direct key/ID or digits lookup
  const checkId = (id) => {
    if (!id) return false;
    if (verifiedUsers[id]?.verified === true) return true;
    const digits = String(id).replace(/\D/g, '');
    if (digits && verifiedUsers[digits]?.verified === true) return true;
    return false;
  };

  if (checkId(userId)) return true;

  // 2. Canonical user key lookup (LID <-> PN mapping)
  const canonicalKey = resolveCanonicalUserKey(userId, session);
  if (canonicalKey && checkId(canonicalKey)) return true;

  // 3. Universal user matching using isSameUser against every verified record
  for (const [vKey, vVal] of Object.entries(verifiedUsers)) {
    if (vVal?.verified === true) {
      if (isSameUser(vKey, userId, session)) return true;
    }
  }

  return false;
}

/**
 * Periodically purges expired pending captchas and kick reasons to prevent memory leaks.
 */
export function cleanupExpiredCaptchas() {
  const now = Date.now();
  for (const [key, obj] of pendingCaptchas.entries()) {
    // If pending captcha is older than 15 minutes without timer, purge it
    if (obj?.timestamp && now - obj.timestamp > 15 * 60 * 1000) {
      if (obj.timeoutHandle) clearTimeout(obj.timeoutHandle);
      pendingCaptchas.delete(key);
      const colonIdx = key.indexOf(':');
      if (colonIdx !== -1) {
        removePendingCaptchaFromStore(key.slice(0, colonIdx), key.slice(colonIdx + 1));
      }
    }
  }
  for (const [key, kick] of recentKickReasons.entries()) {
    if (kick?.expires && now > kick.expires) {
      recentKickReasons.delete(key);
    }
  }
}

// Run cleanup every 5 minutes
setInterval(cleanupExpiredCaptchas, 5 * 60 * 1000).unref?.();
