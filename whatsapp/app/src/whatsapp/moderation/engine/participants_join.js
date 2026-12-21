import { saveModerationStore } from '../store.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { resolveCanonicalUserKey, normalizeJid } from '../../../utils/security.js';
import { checkSuspiciousName } from '../securityScanner.js';
import { gt } from './translations.js';
import {
  isSelfParticipant,
  generateBotWelcomeMessage,
  sendMissingAdminWarning,
  executePenalty,
} from './penalties.js';
import { groupJoinMap } from './filters.js';
import { formatMessageTemplate } from './participants_template.js';
import { createAndScheduleJoinCaptcha, deliverWelcomeAndCaptcha } from './participants_captcha.js';

export async function handleParticipantJoin({
  session,
  groupId,
  action,
  update,
  participants,
  filteredParticipants,
  store,
  config,
  rawMsg,
}) {
  // 1. Anti-Raid velocity check
  const antiRaid = config.antispam?.anti_raid;
  if (antiRaid?.enabled) {
    const now = Date.now();
    const windowMs = (antiRaid.window_seconds || 10) * 1000;
    const joins = (groupJoinMap.get(groupId) || []).filter((t) => now - t < windowMs);

    for (let i = 0; i < participants.length; i++) joins.push(now);
    groupJoinMap.set(groupId, joins);

    if (joins.length >= (antiRaid.max_joins || 5)) {
      logger.warn(`🛡️ Anti-Raid triggered for group ${groupId}! ${joins.length} joins detected.`);
      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.anti_raid_activated'),
        },
        rawMsg
      );
      // Lockdown group send permissions via Baileys if possible
      try {
        await session.sock.groupSettingUpdate(groupId, 'announcement');
      } catch (e) {
        logger.warn({ error: e.message }, 'Failed to set group announcement mode on anti-raid');
      }
    }
  }

  // 2. Check participants against Group Ban & Global Ban Federation & Greetings
  for (const participantJid of filteredParticipants) {
    // If the bot itself joined the group, post the Bot Welcome & Capability message
    if (isSelfParticipant(participantJid, session)) {
      let isBotAdmin = false;
      if (session?.sock?.groupMetadata) {
        try {
          const meta = await session.sock.groupMetadata(groupId);
          const myUser = session.sock.user;
          const myId = myUser?.id ? normalizeJid(myUser.id) : '';
          const myLid = myUser?.lid ? normalizeJid(myUser.lid) : '';
          const myUserDigits = myId.split('@')[0].replace(/\D/g, '');

          const p = meta?.participants?.find((part) => {
            const pid = part.id ? part.id.split('@')[0].replace(/\D/g, '') : '';
            return pid === myUserDigits || part.id === myId || (myLid && part.id === myLid);
          });
          if (p && (p.admin === 'admin' || p.admin === 'superadmin')) {
            isBotAdmin = true;
          }
        } catch (e) {
          logger.debug({ error: e.message, groupId }, 'Failed to check bot admin status on join');
        }
      }

      const botWelcomeText = generateBotWelcomeMessage(isBotAdmin, config);
      await reply(session, groupId, { text: botWelcomeText }, rawMsg, { skipSpamGuard: true });
      continue;
    }

    const userId = participantJid.split('@')[0];
    const cleanDigits = userId.replace(/\D/g, '');

    // Local Group Ban Check
    const bannedUsersMap = config.banned_users || {};
    const banInfo = bannedUsersMap[userId] || (cleanDigits ? bannedUsersMap[cleanDigits] : null);

    if (banInfo) {
      // User was banned from this group -> notify via private DM and auto-kick
      // Fetch group title for human readable group name
      let groupTitle = groupId.split('@')[0];
      if (session?.sock?.groupMetadata) {
        try {
          const meta = await session.sock.groupMetadata(groupId);
          if (meta?.subject) groupTitle = meta.subject;
        } catch (_e) {}
      }
      try {
        await session.sock.sendMessage(participantJid, {
          text: gt(config, 'bot_replies.join_ban_enforced_dm', {
            group: groupTitle,
            reason: banInfo.reason || 'Banned by group moderation',
          }),
        });
      } catch (dmErr) {
        logger.warn({ error: dmErr.message }, `Failed to send join ban DM to ${participantJid}`);
      }

      try {
        const kickRes = await session.sock.groupParticipantsUpdate(
          groupId,
          [participantJid],
          'remove'
        );
        // Evaluate Baileys status response
        const kickStatus =
          Array.isArray(kickRes) && kickRes.length > 0 ? String(kickRes[0]?.status || '') : '200';
        if (kickStatus === '403' || kickStatus === '500') {
          await sendMissingAdminWarning(
            session,
            groupId,
            'Auto-remove banned user on rejoin',
            rawMsg
          );
        } else {
          await reply(
            session,
            groupId,
            {
              text: gt(config, 'bot_replies.join_ban_enforced_group', {
                user: cleanDigits || userId,
              }),
              mentions: [participantJid],
            },
            rawMsg,
            { skipSpamGuard: true }
          );
        }
      } catch (kickErr) {
        const kickErrMsg = (kickErr.message || '').toLowerCase();
        logger.warn(
          { error: kickErr.message },
          `Failed to auto-remove banned user ${participantJid}`
        );
        if (
          kickErrMsg.includes('not-authorized') ||
          kickErrMsg.includes('forbidden') ||
          kickErrMsg.includes('403') ||
          kickErrMsg.includes('500') ||
          kickErrMsg.includes('internal-server-error')
        ) {
          await sendMissingAdminWarning(
            session,
            groupId,
            'Auto-remove banned user on rejoin',
            rawMsg
          );
        }
      }
      continue;
    }

    // Global Ban Federation check
    if (config.federation_id) {
      const fed = store.federations.find((f) => f.id === config.federation_id);
      if (
        fed &&
        (fed.banned_users.includes(userId) ||
          (cleanDigits && fed.banned_users.includes(cleanDigits)))
      ) {
        await executePenalty(
          session,
          groupId,
          userId,
          'ban',
          'Banned in Global Ban Federation',
          rawMsg
        );
        continue;
      }
    }

    // Check suspicious spam/drugs/nsfw name pattern on participant join
    if (config.name_ban_enabled !== false) {
      const contact = session.contactCache?.get(participantJid);
      const contactName = contact?.name || contact?.notify || '';
      const nameViolation = checkSuspiciousName(contactName);
      if (nameViolation) {
        logger.warn(
          { participantJid, contactName, nameViolation },
          '🚫 Prohibited Name Pattern detected on joining WhatsApp participant'
        );
        const banAction = config.name_ban_action || 'ban';
        if (banAction === 'ban') {
          config.banned_users = config.banned_users || {};
          config.banned_users[cleanDigits || userId] = {
            timestamp: Date.now(),
            reason: `Prohibited name pattern (${nameViolation})`,
          };
          store.groups[groupId] = config;
          saveModerationStore(store);
        }
        try {
          await session.sock.groupParticipantsUpdate(groupId, [participantJid], 'remove');
          await reply(
            session,
            groupId,
            {
              text: gt(config, 'bot_replies.auto_moderation_name_notice', {
                user: cleanDigits || userId,
                reason: nameViolation,
              }),
              mentions: [participantJid],
            },
            rawMsg,
            { skipSpamGuard: true }
          );
        } catch (_err) {}
        continue;
      }
    }

    // Build consolidated Welcome + Rules + Captcha message (Single message to reduce spam)
    const isWelcomeEnabled = Boolean(config.greetings?.welcome_enabled);
    const isRulesOnJoin = Boolean(config.rules?.show_on_join && config.rules?.text);
    const isCaptchaEnabled = Boolean(config.greetings?.captcha_enabled);

    if (isWelcomeEnabled || isRulesOnJoin || isCaptchaEnabled) {
      // Reset old Captcha verification status on rejoin if Captcha is enabled so user must verify again
      if (isCaptchaEnabled && config.verified_users) {
        delete config.verified_users[userId];
        if (cleanDigits) delete config.verified_users[cleanDigits];
        const canonicalRejoin = resolveCanonicalUserKey(participantJid, session);
        if (canonicalRejoin) delete config.verified_users[canonicalRejoin];
        store.groups[groupId] = config;
        saveModerationStore(store);
      }
      let groupMeta = null;
      if (session?.sock?.groupMetadata) {
        try {
          groupMeta = await session.sock.groupMetadata(groupId);
        } catch (e) {
          logger.debug({ error: e.message, groupId }, 'Failed to fetch group metadata');
        }
      }

      const messageParts = [];

      // 1. Welcome Message Header
      if (isWelcomeEnabled) {
        let welcomeMsg =
          config.greetings.welcome_text ||
          config.greetings.welcome_message ||
          gt(config, 'bot_replies.welcome_template_default');
        welcomeMsg = formatMessageTemplate(welcomeMsg, {
          userId,
          participantJid,
          groupId,
          groupMeta,
          config,
          session,
        });
        messageParts.push(welcomeMsg);
      } else if (isRulesOnJoin || isCaptchaEnabled) {
        messageParts.push(gt(config, 'bot_replies.welcome_short_greeting', { user: userId }));
      }

      // 2. Inline Group Rules (Appended if show_on_join is active)
      if (isRulesOnJoin) {
        messageParts.push(`📜 *${gt(config, 'bot_replies.rules_title')}:*\n${config.rules.text}`);
      }

      // 3. Inline Captcha Challenge
      if (isCaptchaEnabled) {
        const captchaSection = createAndScheduleJoinCaptcha({
          session,
          groupId,
          userId,
          cleanDigits,
          participantJid,
          action,
          update,
          config,
          rawMsg,
        });
        messageParts.push(captchaSection);
      }

      const fullText = messageParts.join('\n\n');
      await deliverWelcomeAndCaptcha({
        session,
        groupId,
        userId,
        participantJid,
        groupMeta,
        config,
        isCaptchaEnabled,
        fullText,
        rawMsg,
      });
    }
  }
}
