import { delay } from '@whiskeysockets/baileys';
import { logger } from '../logger.js';
import { ADMIN_NUMBERS, ADMIN_NOTIFICATIONS_ENABLED, WELCOME_MESSAGE_ENABLED } from '../config.js';
import { getJid } from '../utils/jid.js';
import { maskData, isAdmin } from '../utils/security.js';
import { formatHATime } from '../utils/format.js';
import { markUserAsSeen } from '../state.js';
import { sessions, enqueue } from '../session.js';
import { sendHANotification } from '../ha.js';
import { getGroupModerationConfig, loadModerationStore } from './moderation/store.js';
import { t } from '../locales/loader.js';
import { executeDiagnostic } from './actions_diagnostic.js';

// Sliding window store for bot outbound message rate limiting
// Map<jid, Array<timestamp>>
const botOutboundWindows = new Map();
// Map<jid, number> (timestamp until muted)
const botMutedUntilMap = new Map();
// Set of active diagnostic target JIDs (exempt from self-message filtering and outbound anti-spam mute)
export const activeDiagnosticChats = new Set();

/**
 * Resets the bot outbound rate limit window and mute state.
 * If jid is null, resets for all chats.
 */
export function resetBotOutboundSpamGuard(jid = null) {
  if (jid) {
    botOutboundWindows.delete(jid);
    botMutedUntilMap.delete(jid);
  } else {
    botOutboundWindows.clear();
    botMutedUntilMap.clear();
  }
}

/**
 * Checks and updates the bot outbound anti-spam rate limiter for a specific chat/group JID.
 * EXEMPT: Telegram Relay messages (options.isTelegramRelay) or options.skipSpamGuard.
 */
export async function checkBotOutboundSpamGuard(session, jid, options = {}) {
  const targetJid = String(jid || '').trim();
  if (options?.isTelegramRelay || options?.skipSpamGuard || activeDiagnosticChats.has(targetJid)) {
    return { allowed: true };
  }

  const now = Date.now();
  if (!targetJid) return { allowed: true };

  // 1. Check if chat is currently stummschaltet (muted)
  const mutedUntil = botMutedUntilMap.get(targetJid) || 0;
  if (now < mutedUntil) {
    const remainingSec = Math.ceil((mutedUntil - now) / 1000);
    logger.warn(
      { jid: maskData(targetJid), remainingSec },
      '🚫 Bot reply blocked by Outbound Anti-Spam Mute'
    );
    return { allowed: false, remainingSec };
  }

  // 2. Check moderation config for this group / chat
  let enabled = true;
  let maxMessagesIn5s = 5;
  try {
    const modStore = loadModerationStore();
    if (modStore && modStore.global_enabled === false) {
      enabled = false;
    } else {
      const groupCfg = getGroupModerationConfig(targetJid);
      if (groupCfg && groupCfg.antispam && groupCfg.antispam.bot_anti_spam) {
        enabled = groupCfg.antispam.bot_anti_spam.enabled !== false;
        maxMessagesIn5s = groupCfg.antispam.bot_anti_spam.max_messages_5s || 5;
      }
    }
  } catch (_e) {
    // Default to enabled
  }

  if (!enabled) {
    return { allowed: true };
  }

  // 3. Update 5s sliding window
  const windowMs = 5000;
  let timestamps = botOutboundWindows.get(targetJid) || [];
  timestamps = timestamps.filter((t) => now - t < windowMs);
  timestamps.push(now);
  botOutboundWindows.set(targetJid, timestamps);

  // 4. Check if limit is exceeded (strictly greater than maxMessagesIn5s)
  if (timestamps.length > maxMessagesIn5s) {
    let memberCount = 2; // Default for 1:1 chats
    if (targetJid.includes('@g.us')) {
      memberCount = 10; // Default estimate for groups
      try {
        if (session?.sock?.groupMetadata) {
          const meta = await session.sock.groupMetadata(targetJid).catch(() => null);
          if (meta && Array.isArray(meta.participants) && meta.participants.length > 0) {
            memberCount = meta.participants.length;
          }
        }
      } catch (_e) {}
    }

    const msgCount = timestamps.length;
    // Formula: X = Nachrichten_in_5s * Mitgliederauszahl_Gruppe
    const muteSeconds = Math.max(10, msgCount * memberCount);
    const muteDurationMs = muteSeconds * 1000;

    botMutedUntilMap.set(targetJid, now + muteDurationMs);
    botOutboundWindows.set(targetJid, []);

    logger.warn(
      { jid: maskData(targetJid), msgCount, memberCount, muteSeconds },
      '⚠️ Bot Outbound Anti-Spam limit reached! Muting bot responses in chat.'
    );

    return {
      allowed: false,
      triggerWarning: true,
      muteSeconds,
      msgCount,
      memberCount,
    };
  }

  return { allowed: true };
}

/**
 * Sends a relative-path reply and tracks it in stats.
 */
export async function reply(session, jid, content, quotedMsg = null, options = {}) {
  if (!session.sock) {
    logger.warn(
      { sessionId: session.id, jid: maskData(jid) },
      'Cannot send reply: Socket not initialized'
    );
    return null;
  }

  let targetJid = String(jid || '').trim();
  if (targetJid && !targetJid.includes('@')) {
    targetJid = `${targetJid}@s.whatsapp.net`;
  }
  if (targetJid.endsWith('@lid') && session?.contactCache) {
    for (const c of session.contactCache.values()) {
      if (c.lid === targetJid || c.id === targetJid) {
        if (c.id && c.id.endsWith('@s.whatsapp.net')) {
          targetJid = c.id;
          break;
        }
      }
    }
  }

  // Check Outbound Anti-Spam Guard (Exempt: Telegram Relay / skipSpamGuard)
  if (!options?.skipSpamGuard && !options?.isTelegramRelay) {
    const spamCheck = await checkBotOutboundSpamGuard(session, targetJid, options);
    if (!spamCheck.allowed) {
      if (spamCheck.triggerWarning) {
        const groupCfg = targetJid.endsWith('@g.us') ? getGroupModerationConfig(targetJid) : null;
        const lang = groupCfg?.language || 'en';
        const warningText = t(lang, 'bot_replies.outbound_spam_warning', {
          msgCount: spamCheck.msgCount,
          muteSeconds: spamCheck.muteSeconds,
          memberCount: spamCheck.memberCount,
        });
        try {
          await enqueue(session, () =>
            session.sock.sendMessage(
              targetJid,
              { text: warningText },
              quotedMsg ? { quoted: quotedMsg } : {}
            )
          );
        } catch (_e) {}
      }
      return null;
    }
  }

  try {
    // Build sendMessage options — attach quoted for context in busy groups
    const sendOptions = quotedMsg ? { quoted: quotedMsg } : {};
    const contentObj = typeof content === 'string' ? { text: content } : content;
    const result = await enqueue(session, () =>
      session.sock.sendMessage(targetJid, contentObj, sendOptions)
    );
    if (result && result.key && result.key.id && session.messageStore) {
      session.messageStore.set(result.key.id, result);
    }
    const text = contentObj.text || '[Mixed Content]';
    const target = targetJid.includes('@g.us') ? targetJid : targetJid.split('@')[0].split(':')[0];

    trackSent(session, target, text);
    return result;
  } catch (err) {
    if (
      !options?.isRetry &&
      (err?.message?.includes('Connection Closed') ||
        err?.message?.includes('Socket closed') ||
        err?.output?.statusCode === 428)
    ) {
      await delay(1000);
      if (session.sock) {
        return reply(session, targetJid, content, quotedMsg, { ...options, isRetry: true });
      }
    }

    if (!options?.silentFail) {
      const text = typeof content === 'string' ? content : content?.text || '[Mixed Content]';
      const reasonText = err?.message || String(err || 'Unknown sending error');
      trackFailure(session, targetJid, text, reasonText);
      logger.error({ error: reasonText, jid: targetJid }, 'Failed to send reply');
    }
    return null;
  }
}

export function trackSent(session, target, message) {
  const timestamp = formatHATime(new Date());
  const displayTarget = target.includes('@g.us') ? target : target.split('@')[0];
  session.recentSent.unshift({
    timestamp,
    target: maskData(displayTarget),
    message: maskData(message),
  });
  if (session.recentSent.length > 5) session.recentSent.pop();

  // Update session stats for sent counter and attributes
  if (session.stats) {
    session.stats.sent = (session.stats.sent || 0) + 1;
    session.stats.lifetime_sent = (session.stats.lifetime_sent || 0) + 1;
    session.stats.last_sent_message = maskData(message);
    session.stats.last_sent_target = maskData(displayTarget);
    session.stats.last_sent_time = Date.now();
  }
}

export function trackReceived(session, sender, message) {
  const timestamp = formatHATime(new Date());
  const displaySender = sender.includes('@g.us') ? sender : sender.split('@')[0];
  session.recentReceived.unshift({
    timestamp,
    sender: maskData(displaySender),
    message: maskData(message),
  });
  if (session.recentReceived.length > 5) session.recentReceived.pop();

  // Update session stats for received counter and attributes
  if (session.stats) {
    session.stats.received = (session.stats.received || 0) + 1;
    session.stats.last_received_message = maskData(message);
    session.stats.last_received_sender = maskData(displaySender);
    session.stats.last_received_time = Date.now();
  }
}

export function trackFailure(session, target, message, reason) {
  if (!session) return;
  const timestamp = formatHATime(new Date());
  const displayTarget = target
    ? target.includes('@g.us')
      ? target
      : target.split('@')[0].split(':')[0]
    : 'unknown';
  const cleanReason =
    typeof reason === 'string' ? reason : reason?.message || String(reason || 'Unknown error');

  if (Array.isArray(session.recentFailures)) {
    session.recentFailures.unshift({
      timestamp,
      target: maskData(displayTarget),
      message: maskData(message || ''),
      reason: cleanReason,
    });
    if (session.recentFailures.length > 5) session.recentFailures.pop();
  }

  if (session.stats) {
    session.stats.failed = (session.stats.failed || 0) + 1;
    session.stats.lifetime_failed = (session.stats.lifetime_failed || 0) + 1;
    session.stats.last_failed_message = maskData(message || '');
    session.stats.last_failed_target = maskData(displayTarget);
    session.stats.last_error_reason = cleanReason;
    session.stats.last_failed_time = Date.now();
    logger.debug(
      { sessionId: session.id, jid: maskData(displayTarget) },
      '📉 Stat: Failed incremented'
    );
  }
}

/**
 * Notifies administrators with a text message.
 * Will attempt to find ANY connected session if the provided one is down.
 * Falls back to Home Assistant persistent notifications if no WhatsApp session is active.
 */
export async function notifyAdmins(session, text) {
  if (!ADMIN_NOTIFICATIONS_ENABLED) return;

  const targets = [...ADMIN_NUMBERS];
  if (targets.length === 0 && session.sock?.user?.id) {
    targets.push(session.sock.user.id.split(':')[0]);
  }

  if (targets.length === 0) return;

  // Find a sender session (prefer the current one if it's connected)
  let senderSession = session;
  if (!senderSession.isConnected || !senderSession.sock) {
    senderSession = Array.from(sessions.values()).find((s) => s.isConnected && s.sock) || null;
  }

  if (senderSession) {
    for (const admin of targets) {
      const jid = getJid(admin);
      await reply(senderSession, jid, { text }).catch((e) =>
        logger.error(
          { error: e.message, admin: maskData(jid) },
          'Failed to notify admin via WhatsApp'
        )
      );
    }
  } else {
    // Fallback: Home Assistant Persistent Notification
    logger.info('No active WhatsApp sessions found for admin notification. Falling back to HA.');
    await sendHANotification('WhatsApp Addon Alert', text, `whatsapp_alert_${Date.now()}`);
  }
}

/**
 * Runs a set of diagnostic WhatsApp features.
 */
export async function runDiagnostic(session, senderJid, addLogFn) {
  return executeDiagnostic(session, senderJid, addLogFn, { reply, activeDiagnosticChats });
}

/**
 * Sends a role-aware welcome message.
 */
export async function sendWelcomeMessage(session, jid) {
  const isAdminUser = isAdmin(jid, session);
  const role = isAdminUser ? '*Admin*' : '*Standard User*';

  let welcomeText =
    `👋 *Welcome to the Home Assistant WhatsApp Bridge!*\n\n` + `Your current role: ${role}\n\n`;

  if (isAdminUser) {
    welcomeText += `💡 *Admin Tip:* Use \`ha-app-status\` for health checks or \`ha-app-help\` for all control commands.\n\n`;
  } else {
    welcomeText += `💡 *Tip:* Use \`ha-app-ping\` to check connectivity or \`ha-app-help\` for available commands.\n\n`;
  }

  welcomeText +=
    `🔗 *Docs & Support:*\n` +
    `• https://faserf.github.io/ha-whatsapp/\n` +
    `• https://faserf.github.io/ha-whatsapp/support.html`;

  await reply(session, jid, { text: welcomeText });
}

export function handleFirstContact(session, event) {
  if (
    WELCOME_MESSAGE_ENABLED &&
    !event.is_group &&
    !event.raw?.key?.fromMe &&
    !event.from_me &&
    event.content
  ) {
    const personJid = event.raw?.key?.participant || event.sender;
    if (markUserAsSeen(personJid)) {
      logger.info({ jid: maskData(personJid) }, '👋 Sending first-contact welcome message');
      sendWelcomeMessage(session, event.sender).catch((e) =>
        logger.error({ error: e.message }, 'Failed to send welcome message')
      );
    }
  }
}
