import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { resolveCanonicalUserKey } from '../../../utils/security.js';
import { gt } from './translations.js';
import { recentKickReasons, getWindowKey } from './captcha.js';
import { formatMessageTemplate } from './participants_template.js';

export async function handleParticipantLeave({
  session,
  groupId,
  action,
  filteredParticipants,
  store,
  config,
  rawMsg,
}) {
  // Goodbye message
  if (!config.greetings?.goodbye_enabled) return;

  logger.info({ groupId, action }, '👋 Sending goodbye message');
  let groupMeta = null;
  if (session?.sock?.groupMetadata) {
    try {
      groupMeta = await session.sock.groupMetadata(groupId);
    } catch (e) {
      logger.debug(
        { error: e.message, groupId },
        'Failed to fetch group metadata for goodbye greeting'
      );
    }
  }

  for (const participantJid of filteredParticipants) {
    const userId = participantJid.split('@')[0];
    const cleanDigits = userId.replace(/\D/g, '');

    // --- Determine departure reason ---
    let departureReason = '';
    if (action === 'leave') {
      departureReason = gt(config, 'bot_replies.departure_voluntary');
    } else if (action === 'remove') {
      // Check recent kick reason registry (e.g. captcha timeout)
      const canonicalUser = resolveCanonicalUserKey(userId, session);
      const kickKeys = [
        getWindowKey(groupId, userId),
        cleanDigits ? getWindowKey(groupId, cleanDigits) : null,
        canonicalUser ? getWindowKey(groupId, canonicalUser) : null,
      ].filter(Boolean);

      for (const kKey of kickKeys) {
        const recentKick = recentKickReasons.get(kKey);
        if (recentKick && recentKick.expires > Date.now()) {
          departureReason = recentKick.reason;
          recentKickReasons.delete(kKey);
          break;
        }
      }

      if (!departureReason) {
        // Check group ban
        const bannedMap = config.banned_users || {};
        const banInfo = bannedMap[userId] || (cleanDigits ? bannedMap[cleanDigits] : null);
        if (banInfo) {
          departureReason = `🚫 ${gt(config, 'bot_replies.departure_banned')}${banInfo.reason ? ` — _${banInfo.reason}_` : ''}`;
        }
      }

      if (!departureReason) {
        // Check federation ban
        const fedId = config.federation_id;
        if (fedId) {
          const fed = store.federations?.find((f) => f.id === fedId);
          if (
            fed &&
            (fed.banned_users?.includes(userId) ||
              (cleanDigits && fed.banned_users?.includes(cleanDigits)))
          ) {
            departureReason = `🌐 ${gt(config, 'bot_replies.departure_fed_banned')}`;
          }
        }
      }

      if (!departureReason) {
        const warningsMap = config.warnings?.user_warns || {};
        const warnings = warningsMap[userId] || (cleanDigits ? warningsMap[cleanDigits] : null);
        const warnCount = Array.isArray(warnings) ? warnings.length : warnings ? 1 : 0;
        if (warnCount > 0) {
          departureReason = `⚠️ ${gt(config, 'bot_replies.departure_warn_limit', { count: warnCount })}`;
        }
      }

      if (!departureReason) {
        departureReason = `🔇 ${gt(config, 'bot_replies.departure_admin_remove')}`;
      }
    }

    let goodbyeMsg =
      config.greetings.goodbye_text ||
      config.greetings.goodbye_message ||
      gt(config, 'bot_replies.goodbye_template_default');
    goodbyeMsg = formatMessageTemplate(goodbyeMsg, {
      userId,
      participantJid,
      groupId,
      groupMeta,
      config,
      session,
    });

    if (departureReason) {
      goodbyeMsg += `\n\n📋 *${gt(config, 'bot_replies.reason_label')}:* ${departureReason}`;
    }

    const goodbyeTarget = config.greetings.goodbye_target || 'private';
    if (goodbyeTarget === 'private') {
      // Resolve direct phone JID for leaving user (bare LIDs cannot receive unestablished DMs)
      let targetDmJid = participantJid;
      if (targetDmJid && targetDmJid.endsWith('@lid') && session?.contactCache) {
        for (const c of session.contactCache.values()) {
          if (c.lid === targetDmJid || c.id === targetDmJid) {
            if (c.id && c.id.endsWith('@s.whatsapp.net')) {
              targetDmJid = c.id;
              break;
            }
          }
        }
      }
      if (!targetDmJid || targetDmJid.endsWith('@lid')) {
        const canonicalPhone = resolveCanonicalUserKey(participantJid, session);
        if (canonicalPhone && /^\d+$/.test(canonicalPhone)) {
          targetDmJid = `${canonicalPhone}@s.whatsapp.net`;
        }
      }

      let sentDM = null;
      if (targetDmJid && !targetDmJid.endsWith('@lid')) {
        sentDM = await reply(session, targetDmJid, { text: goodbyeMsg }, null, {
          silentFail: true,
        });
      }
      if (!sentDM) {
        // Gracefully fallback to group if DM delivery fails or user only has an unresolvable LID
        await reply(session, groupId, { text: goodbyeMsg }, rawMsg);
      }
    } else {
      // Send Goodbye message directly to Group
      await reply(session, groupId, { text: goodbyeMsg }, rawMsg);
    }
  }
}
