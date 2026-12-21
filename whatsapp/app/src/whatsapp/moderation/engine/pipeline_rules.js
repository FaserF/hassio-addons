import { processAiModeration } from '../ai.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { gt } from './translations.js';
import { executePenalty, issueUserWarning } from './penalties.js';
import { SPAM_INVITE_LINK_PATTERNS } from './filters.js';

export async function handleContentLocks({
  session,
  groupId,
  userId,
  text,
  event,
  rawMsg,
  config,
}) {
  const locks = config.locks || {};

  // Helper for lock penalty
  const triggerLock = async (lockKey, lockTitle) => {
    const lock = locks[lockKey];
    if (lock && lock.enabled) {
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {
          /* ignore delete failure */
        }
      }
      if (config.antispam?.notify_deleted_action !== false) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.content_lock_deleted', { user: userId, type: lockTitle }),
            mentions: [`${userId}@s.whatsapp.net`],
          },
          rawMsg
        );
      }
      if (lock.action && lock.action !== 'delete') {
        await executePenalty(session, groupId, userId, lock.action, `${lockTitle} locked`, rawMsg);
      }
      return true;
    }
    return false;
  };

  if (event.media_type === 'image' && (await triggerLock('image', 'Images'))) return true;
  if (event.media_type === 'video' && (await triggerLock('video', 'Videos'))) return true;
  if (event.media_type === 'audio' && (await triggerLock('audio', 'Voice/Audio'))) return true;
  if (event.media_type === 'document' && (await triggerLock('document', 'Documents'))) return true;
  if (event.media_type === 'sticker' && (await triggerLock('sticker', 'Stickers'))) return true;

  if (
    locks.url?.enabled &&
    /(https?:\/\/|www\.|[a-zA-Z0-9-]+\.(com|de|net|org|io|me|co|app|xyz))/i.test(text)
  ) {
    if (await triggerLock('url', 'Links / URLs')) return true;
  }
  if (locks.invite?.enabled && SPAM_INVITE_LINK_PATTERNS.all.test(text)) {
    if (await triggerLock('invite', 'Group Invite Links')) return true;
  }
  if (
    locks.poll?.enabled &&
    (event.type === 'poll_update' || event.type === 'poll' || event.media_type === 'poll')
  ) {
    if (await triggerLock('poll', 'Polls')) return true;
  }

  // Right-to-Left text check (RTL lock)
  if (locks.rtl?.enabled && /[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/.test(text)) {
    if (await triggerLock('rtl', 'RTL text')) return true;
  }

  // Contact lock check
  if (event.media_type === 'contact' && (await triggerLock('contact', 'Contacts'))) return true;

  // Location lock check
  if (event.media_type === 'location' && (await triggerLock('location', 'Locations'))) return true;

  // Forwarded message lock check
  if (
    event.is_forwarded ||
    Boolean(rawMsg?.message?.[Object.keys(rawMsg?.message || {})[0]]?.contextInfo?.isForwarded)
  ) {
    if (await triggerLock('forwarded', 'Forwarded messages')) return true;
  }

  return false;
}

export async function handleAntiSpamLinks({ session, groupId, userId, text, rawMsg, config }) {
  if (!config.anti_spam_links_enabled || !text) return false;

  const blockedPlatforms = config.antispam?.blocked_invite_platforms || {};
  let inviteMatch = false;
  for (const [platKey, pattern] of Object.entries(SPAM_INVITE_LINK_PATTERNS)) {
    if (platKey === 'all') continue;
    if (blockedPlatforms[platKey] !== false && pattern.test(text)) {
      inviteMatch = true;
      break;
    }
  }
  logger.debug(
    {
      groupId,
      userId,
      anti_spam_links_enabled: true,
      textSnippet: text.slice(0, 80),
      inviteMatch,
    },
    '🔗 Anti-spam link check'
  );
  if (inviteMatch) {
    if (rawMsg?.key?.id) {
      try {
        await session.sock.sendMessage(groupId, { delete: rawMsg.key });
      } catch (e) {
        logger.warn(
          { groupId, userId, err: e?.message },
          'Anti-spam: message delete failed (bot may not be admin)'
        );
      }
    }

    const isNotifyEnabled = config.antispam?.notify_deleted_action !== false;
    if (isNotifyEnabled) {
      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.antispam_link_deleted', { user: userId }),
          mentions: [`${userId}@s.whatsapp.net`],
        },
        rawMsg
      );
    }
    return true;
  }

  return false;
}

export async function handleBlacklist({ session, groupId, userId, text, rawMsg, config }) {
  const blacklistWords = [
    ...(Array.isArray(config.blacklist?.words) ? config.blacklist.words : []),
    ...(Array.isArray(config.blacklisted_words) ? config.blacklisted_words : []),
  ];
  const isBlacklistEnabled = config.blacklist?.enabled !== false && blacklistWords.length > 0;

  if (!isBlacklistEnabled) return false;

  const lowerText = text.toLowerCase();
  const matchingMode = config.blacklist?.matching_mode || 'exact'; // default 'exact'

  for (const word of blacklistWords) {
    if (!word) continue;
    const lowerWord = word.toLowerCase();
    let matched = false;
    if (lowerWord.startsWith('/') && lowerWord.endsWith('/')) {
      try {
        const regex = new RegExp(lowerWord.slice(1, -1), 'i');
        matched = regex.test(text);
      } catch (e) {
        /* invalid regex */
      }
    } else if (lowerWord.includes('*')) {
      const pattern = lowerWord.replace(/\*/g, '.*');
      matched = new RegExp(`^${pattern}$`, 'i').test(lowerText);
    } else if (matchingMode === 'contains') {
      matched = lowerText.includes(lowerWord);
    } else {
      // Exact word match (matches standalone word with word boundaries or punctuation)
      const escapedWord = lowerWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordBoundaryRegex = new RegExp(
        `(?:^|[^\\p{L}\\p{N}_])${escapedWord}(?:$|[^\\p{L}\\p{N}_])`,
        'ui'
      );
      matched = wordBoundaryRegex.test(lowerText);
    }

    if (matched) {
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {}
      }
      const blAction = config.blacklist.action || 'delete';
      if (config.antispam?.notify_deleted_action !== false) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.blacklist_deleted', { user: userId }),
            mentions: [`${userId}@s.whatsapp.net`],
          },
          rawMsg
        );
      }
      if (blAction !== 'delete') {
        await executePenalty(
          session,
          groupId,
          userId,
          blAction,
          `Blacklist match: "${word}"`,
          rawMsg
        );
      }
      return true;
    }
  }

  return false;
}

export async function handleNotesRulesAiAndSecurity({
  session,
  groupId,
  userId,
  text,
  rawMsg,
  store,
  config,
}) {
  // 4b. AI Intent & Scam Detection (for long or suspicious messages)
  if (config.ai?.enabled && text.length > 30) {
    const storeGeminiKey = store.gemini_api_key;
    const intentResult = await processAiModeration(text, config.ai, storeGeminiKey, 'intent_scan');
    if (intentResult === 'SPAM') {
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {}
      }
      await reply(session, groupId, { text: gt(config, 'bot_replies.ai_guard_deleted') }, rawMsg);
      await executePenalty(
        session,
        groupId,
        userId,
        'warn',
        'AI detected fraudulent/scam intent in message',
        rawMsg
      );
      return true;
    }
  }

  // 6. Notes & Rules trigger matching
  if (text) {
    // Check Notes (trigger via #notename or !notename or exact name)
    if (config.notes && typeof config.notes === 'object') {
      const cleanText = text.replace(/^[#!]/, '').trim().toLowerCase();
      if (config.notes[cleanText]) {
        await reply(session, groupId, { text: config.notes[cleanText] }, rawMsg);
        return true;
      }
    }

    // Check Rules trigger
    if (text.toLowerCase() === '!rules' || text.toLowerCase() === '#rules') {
      const rulesText = config.rules?.text || 'No rules configured for this group.';
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.group_rules', { rules: rulesText }) },
        rawMsg
      );
      return true;
    }
  }

  // 7. Gemini AI Context & FAQ Engine
  if (config.ai?.enabled && config.ai?.faq_auto_reply && text) {
    const aiReply = await processAiModeration(text, config.ai, store.gemini_api_key);
    if (aiReply) {
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.ai_assistant', { reply: aiReply }) },
        rawMsg
      );
      return true;
    }
  }

  // 9. Sentiment Moderation via AI
  if (config.ai?.enabled && config.ai?.sentiment_moderation && text && text.length > 10) {
    const apiKey = store.gemini_api_key || process.env.GEMINI_API_KEY;
    if (apiKey) {
      const sentimentConfig = {
        system_prompt:
          'You are a toxicity detector. Analyze the message and reply ONLY with "TOXIC" if it is hateful, threatening, harassing, or extremely offensive. Reply "SAFE" otherwise. No other text.',
        faq_auto_reply: true,
      };
      const result = await processAiModeration(text, sentimentConfig, apiKey);
      if (result && result.trim().toUpperCase().includes('TOXIC')) {
        if (rawMsg?.key?.id) {
          try {
            await session.sock.sendMessage(groupId, { delete: rawMsg.key });
          } catch (e) {
            /* ignore */
          }
        }
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.ai_harmful_deleted'),
          },
          rawMsg
        );
        await issueUserWarning(session, groupId, userId, 'AI detected toxic content', rawMsg);
        return true;
      }
    }
  }

  // 10. Security Scanner (Local Heuristics + Signatures + VirusTotal Cloud)
  const secScan = config.security_scan || { enabled: true, engine: 'local', trigger: 'auto' };
  if (secScan.enabled !== false && secScan.trigger !== 'command') {
    const { performSecurityScan } = await import('../securityScanner.js');
    const scanResult = await performSecurityScan(rawMsg, secScan, store.gemini_api_key);
    if (scanResult?.is_malicious) {
      const threatType = scanResult.threats?.[0]?.type?.toUpperCase() || 'MALWARE / PHISHING LINK';
      if (rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        } catch (e) {
          /* ignore */
        }
      }
      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.security_shield_alert', { threatType }),
        },
        rawMsg
      );
      await issueUserWarning(
        session,
        groupId,
        userId,
        `Security Threat Detected (${threatType})`,
        rawMsg
      );
      return true;
    }
  }

  return false;
}
