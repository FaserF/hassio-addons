import { reply } from '../../actions.js';
import { gt } from './translations.js';
import { SPAM_INVITE_LINK_PATTERNS } from './filters.js';

export async function checkAndNotifyBypassedAction({
  session,
  groupId,
  text,
  event,
  rawMsg,
  config,
  replyKey,
}) {
  if (!config.antispam?.notify_bypassed_actions || !text || rawMsg?.key?.fromMe) {
    return;
  }

  let bypassedReason = null;

  // 1. Anti-spam invite links check
  if (config.anti_spam_links_enabled) {
    const blockedPlatforms = config.antispam?.blocked_invite_platforms || {};
    for (const [platKey, pattern] of Object.entries(SPAM_INVITE_LINK_PATTERNS)) {
      if (platKey === 'all') continue;
      if (blockedPlatforms[platKey] !== false && pattern.test(text)) {
        bypassedReason = `Anti-Spam Invite Link (${platKey})`;
        break;
      }
    }
  }

  // 2. Content locks check if not matched
  if (!bypassedReason && config.locks) {
    const locks = config.locks;
    if (
      locks.url?.enabled &&
      /(https?:\/\/|www\.|[a-zA-Z0-9-]+\.(com|de|net|org|io|me|co|app|xyz))/i.test(text)
    ) {
      bypassedReason = 'URL Link Lock';
    } else if (locks.rtl?.enabled && /[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/.test(text)) {
      bypassedReason = 'Right-To-Left (RTL) Lock';
    } else if (locks.contact?.enabled && event.media_type === 'contact') {
      bypassedReason = 'Contact Card Lock';
    } else if (locks.location?.enabled && event.media_type === 'location') {
      bypassedReason = 'Location Lock';
    }
  }

  // 3. Blacklist check if not matched
  if (!bypassedReason && config.blacklist?.words && Array.isArray(config.blacklist.words)) {
    for (const word of config.blacklist.words) {
      if (!word) continue;
      const isMatch =
        config.blacklist.mode === 'wildcard'
          ? text.toLowerCase().includes(word.toLowerCase())
          : new RegExp(`\\b${word}\\b`, 'i').test(text);
      if (isMatch) {
        bypassedReason = `Blacklisted Word ("${word}")`;
        break;
      }
    }
  }

  if (bypassedReason) {
    await reply(
      session,
      groupId,
      {
        text: gt(config, replyKey, { reason: bypassedReason }),
      },
      rawMsg,
      { skipSpamGuard: true }
    );
  }
}
