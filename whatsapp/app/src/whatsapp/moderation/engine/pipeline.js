import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../store.js';
import { logger } from '../../../logger.js';
import { checkSuspiciousName } from '../securityScanner.js';
import { executePenalty } from './penalties.js';
import { getWindowKey, handlePrivateCaptchaMessage } from './captcha.js';
import { userFloodMap } from './filters.js';
import { handleGroupCaptchaCheck } from './pipeline_captcha.js';
import { checkAndNotifyBypassedAction } from './pipeline_bypass.js';
import { handleAutoTranslation } from './pipeline_translate.js';
import { handleFederationChecks, handleCustomFilters } from './pipeline_filters.js';
import {
  handleContentLocks,
  handleAntiSpamLinks,
  handleBlacklist,
  handleNotesRulesAiAndSecurity,
} from './pipeline_rules.js';

export async function handleModerationMessage(session, event) {
  const store = loadModerationStore();
  const isGroup = event.is_group ?? event.sender?.endsWith('@g.us');
  const groupId = isGroup ? event.from || event.sender : event.sender;
  const config = getGroupModerationConfig(groupId);

  const isTranslationActive =
    config.translation?.enabled !== false &&
    Boolean(config.translation?.enabled || config.translation?.mode === 'auto');
  const isGroupConfigured = config.enabled || isTranslationActive || Boolean(config.stt_enabled);
  if (!store.global_enabled || !isGroupConfigured) {
    logger.debug('Skipping moderation: global_enabled is false or group features not configured');
    return false;
  }

  // Bot's own outgoing messages must NEVER be processed by the moderation pipeline,
  // auto-responders, translation engine, or blacklist under any circumstance.
  // This completely eliminates any feedback loops where bot responses trigger further reactions.
  if (event.raw?.key?.fromMe || event.from_me) return false;

  // Handle Private Chat (DM) messages for pending Captchas
  if (!isGroup) {
    return await handlePrivateCaptchaMessage(session, event);
  }

  // For group messages, event.sender is the participant JID (@s.whatsapp.net),
  // while event.from is the group JID (@g.us). Use the group JID as groupId.
  if (!groupId || !groupId.endsWith('@g.us')) return false;

  const rawMsg = event.raw;
  let userId = event.sender_number;
  if (!userId || userId === groupId.split('@')[0]) {
    const rawParticipant =
      rawMsg?.key?.participant || rawMsg?.participant || rawMsg?.key?.participantAlt;
    if (typeof rawParticipant === 'string') {
      userId = rawParticipant.split('@')[0].replace(/\D/g, '');
    }
  }
  const text = (event.content || '').trim();

  // Guard: userId must be a valid sender number, not empty or the group JID digits
  if (!userId || userId.includes('@')) return false;
  const groupDigits = groupId.split('@')[0];
  if (userId === groupDigits) {
    logger.debug(
      { groupId, userId },
      'Skipping moderation: sender_number matches group JID (no participant JID resolved)'
    );
    return false;
  }

  // In group chats, ONLY actual WhatsApp Group Admins or the bot itself bypass destructive moderation rules.
  const isGroupAdminUser = Boolean(
    (event.is_group ? event.is_group_admin : event.is_admin) || rawMsg?.key?.fromMe
  );

  // 1. TOP PRIORITY: Captcha & Verification check for non-admin users
  const isCaptchaEnabled = Boolean(config.greetings?.captcha_enabled);
  if (isCaptchaEnabled && !isGroupAdminUser) {
    const captchaResult = await handleGroupCaptchaCheck({
      session,
      groupId,
      userId,
      text,
      rawMsg,
      store,
      config,
    });
    if (captchaResult.handled) return true;
  }

  // 2. Muted Users check — delete messages from muted users
  if (config.muted_users && config.muted_users[userId]) {
    const muteEntry = config.muted_users[userId];
    if (!muteEntry.until || muteEntry.until > Date.now()) {
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {}
      }
      return true;
    } else {
      delete config.muted_users[userId];
      store.groups[groupId] = config;
      saveModerationStore(store);
    }
  }

  // 3. Flood Protection check
  const floodConfig = config.antispam?.flood_protection;
  if (floodConfig?.enabled && !isGroupAdminUser) {
    const key = getWindowKey(groupId, userId);
    const now = Date.now();
    const windowMs = (floodConfig.window_seconds || 5) * 1000;
    const timestamps = (userFloodMap.get(key) || []).filter((t) => now - t < windowMs);
    timestamps.push(now);
    userFloodMap.set(key, timestamps);

    if (timestamps.length >= (floodConfig.max_messages || 5)) {
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {}
      }
      await executePenalty(
        session,
        groupId,
        userId,
        floodConfig.action || 'mute',
        `Flood protection triggered (${timestamps.length} msgs in ${floodConfig.window_seconds || 5}s)`,
        rawMsg
      );
      return true;
    }
  }

  // 4. Suspicious spam/drugs/nsfw name pattern
  if (config.name_ban_enabled !== false && !isGroupAdminUser) {
    const senderName = event.sender_name || rawMsg?.pushName || '';
    const nameViolation = checkSuspiciousName(senderName);
    if (nameViolation) {
      logger.warn({ senderName, userId, nameViolation }, '🚫 Flagged suspicious user profile name');
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (_e) {}
      }
      const action = config.name_ban_action || 'ban';
      await executePenalty(
        session,
        groupId,
        userId,
        action,
        `Prohibited Name Pattern: ${nameViolation}`,
        rawMsg
      );
      return true;
    }
  }

  // 5. Approved / Whitelisted User check (exempt from content locks & blacklist)
  if (config.approved && config.approved.includes(userId)) {
    await checkAndNotifyBypassedAction({
      session,
      groupId,
      text,
      event,
      rawMsg,
      config,
      replyKey: 'bot_replies.moderation_bypassed_whitelist',
    });
    return false; // User is whitelisted from content locks & blacklist
  }

  if (isGroupAdminUser) {
    logger.debug({ groupId, userId }, 'Skipping destructive content moderation for admin/bot user');
    await checkAndNotifyBypassedAction({
      session,
      groupId,
      text,
      event,
      rawMsg,
      config,
      replyKey: 'bot_replies.moderation_bypassed_admin',
    });
  }

  // 6. Non-destructive Auto-Translation Engine (never translate bot's own messages or existing translations)
  await handleAutoTranslation({
    session,
    groupId,
    text,
    event,
    rawMsg,
    store,
    config,
    isTranslationActive,
  });

  if (isGroupAdminUser || (config.approved && config.approved.includes(userId))) {
    return false;
  }

  const ctx = { session, groupId, userId, text, event, rawMsg, store, config, isGroupAdminUser };

  // 7. Global Ban Federation check & Shared Blacklist
  if (await handleFederationChecks(ctx)) return true;

  // Auto-Responder / Custom Filters & FAQ triggers check (runs after verification)
  if (await handleCustomFilters(ctx)) return true;

  // 3. Content Locks check
  if (await handleContentLocks(ctx)) return true;

  // 3.5 Anti-Spam Invite Links Check (Standalone Anti-Spam Feature)
  if (await handleAntiSpamLinks(ctx)) return true;

  // 4. Blacklist / Prohibited Words check
  if (await handleBlacklist(ctx)) return true;

  // 4b–10. AI intent scan, notes/rules, AI FAQ, sentiment moderation, security scanner
  if (await handleNotesRulesAiAndSecurity(ctx)) return true;

  return false;
}
