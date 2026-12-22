import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { gt } from './translations.js';
import { executePenalty } from './penalties.js';

// Per-trigger cooldown: prevents the same trigger from firing more than once per group
// within TRIGGER_COOLDOWN_MS milliseconds. Key: `${groupId}:${trigger}`.
// This is defense-in-depth against loops where a bot response contains a trigger substring.
const TRIGGER_COOLDOWN_MS = 30_000;
const _triggerCooldowns = new Map();

export async function handleFederationChecks({
  session,
  groupId,
  userId,
  text,
  rawMsg,
  store,
  config,
}) {
  if (!config.federation_id) return false;

  const fed = store.federations?.find((f) => f.id === config.federation_id);
  if (!fed) return false;

  if (Array.isArray(fed.banned_users) && fed.banned_users.includes(userId)) {
    await executePenalty(
      session,
      groupId,
      userId,
      'ban',
      'Banned in Global Security Federation',
      rawMsg
    );
    return true;
  }

  if (fed.shared_blacklist_enabled !== false && Array.isArray(fed.shared_blacklist)) {
    const lowerText = text.toLowerCase();
    for (const pat of fed.shared_blacklist) {
      if (pat && lowerText.includes(pat.toLowerCase())) {
        if (rawMsg?.key?.id) {
          try {
            await session.sock.sendMessage(groupId, { delete: rawMsg.key });
          } catch (e) {
            logger.warn(
              { groupId, userId, err: e?.message },
              'Federation blacklist: message delete failed'
            );
          }
        }
        await executePenalty(
          session,
          groupId,
          userId,
          'delete',
          `Prohibited link/pattern from Global Federation (${pat})`,
          rawMsg
        );
        if (config.antispam?.notify_deleted_action !== false) {
          await reply(
            session,
            groupId,
            {
              text: gt(config, 'bot_replies.federation_deleted', {
                user: userId,
                pattern: pat,
              }),
              mentions: [`${userId}@s.whatsapp.net`],
            },
            rawMsg
          );
        }
        return true;
      }
    }
  }

  return false;
}

export async function handleCustomFilters({
  session,
  groupId,
  userId,
  text,
  rawMsg,
  config,
  isGroupAdminUser,
}) {
  const allFilters = [
    ...(Array.isArray(config.filters) ? config.filters : []),
    ...(Array.isArray(config.autoresponder?.rules) ? config.autoresponder.rules : []),
    ...(Array.isArray(config.faq?.rules) ? config.faq.rules : []),
  ];

  if (!text || allFilters.length === 0) return false;

  for (const filter of allFilters) {
    if (!filter.trigger) continue;
    let isMatch = false;
    if (filter.is_regex) {
      try {
        isMatch = new RegExp(filter.trigger, 'i').test(text);
      } catch (e) {}
    } else {
      const cleanTrigger = filter.trigger.toLowerCase().trim();
      const lowerText = text.toLowerCase().trim();
      if (lowerText === cleanTrigger || lowerText.includes(cleanTrigger)) {
        isMatch = true;
      }
    }

    if (isMatch) {
      const cooldownKey = `${groupId}:${filter.trigger}`;
      const lastFired = _triggerCooldowns.get(cooldownKey) ?? 0;
      if (Date.now() - lastFired < TRIGGER_COOLDOWN_MS) {
        logger.debug(
          { groupId, trigger: filter.trigger },
          'Trigger cooldown active — skipping to prevent loop'
        );
        continue;
      }
      _triggerCooldowns.set(cooldownKey, Date.now());

      // 1. Dispatch Emoji Reaction directly to the triggering message
      if (filter.reaction_emoji && rawMsg?.key?.id) {
        try {
          await session.sock.sendMessage(groupId, {
            react: { text: filter.reaction_emoji, key: rawMsg.key },
          });
        } catch (e) {
          logger.debug({ error: e.message }, 'Failed to send filter emoji reaction');
        }
      }

      // 2. Dispatch Media Response (Sticker / GIF)
      if (filter.media_type === 'sticker' && filter.media_url) {
        try {
          await session.sock.sendMessage(groupId, {
            sticker: { url: filter.media_url },
          });
        } catch (e) {
          logger.warn({ error: e.message }, 'Failed to send filter sticker');
        }
      } else if (filter.media_type === 'gif' && filter.media_url) {
        try {
          await session.sock.sendMessage(groupId, {
            video: { url: filter.media_url },
            caption: filter.response || '',
            gifPlayback: true,
          });
        } catch (e) {
          logger.warn({ error: e.message }, 'Failed to send filter GIF');
        }
      } else if (filter.response) {
        // 3. Dispatch Text Reply / FAQ Hint
        const isFaq = filter.type === 'faq';
        const replyText = isFaq
          ? gt(config, 'bot_replies.faq_hint', { response: filter.response })
          : filter.response;

        await reply(session, groupId, { text: replyText }, rawMsg);
      }

      // 4. Dispatch Document / File Attachment
      if (filter.file_url && filter.media_type !== 'sticker' && filter.media_type !== 'gif') {
        try {
          await session.sock.sendMessage(groupId, {
            document: { url: filter.file_url },
            fileName: filter.file_name || 'Document.pdf',
            mimetype: 'application/octet-stream',
          });
        } catch (e) {
          logger.warn({ error: e.message }, 'Failed to send filter document attachment');
        }
      }

      // 5. Dispatch Interactive Poll
      if (
        filter.poll_options &&
        Array.isArray(filter.poll_options) &&
        filter.poll_options.length >= 2
      ) {
        try {
          await session.sock.sendMessage(groupId, {
            poll: {
              name: filter.poll_question || 'FAQ Poll',
              values: filter.poll_options,
              selectableCount: 1,
            },
          });
        } catch (e) {
          logger.warn({ error: e.message }, 'Failed to send filter poll');
        }
      }

      if (filter.action && filter.action !== 'reply' && !isGroupAdminUser) {
        if (rawMsg?.key?.id) {
          try {
            await session.sock.sendMessage(groupId, { delete: rawMsg.key });
          } catch (e) {}
        }
        if (filter.action !== 'delete') {
          await executePenalty(
            session,
            groupId,
            userId,
            filter.action,
            `Filter match: "${filter.trigger}"`,
            rawMsg
          );
        }
      }
      return true;
    }
  }

  return false;
}
