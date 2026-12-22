import { registerGreetingsNotesCommands } from './config/greetings_notes.js';
import { registerTestsuiteCommand } from './config/testsuite.js';
import { registerFederationCommands } from './config/federation.js';
import { registerSecurityCommands } from './config/security.js';
import { registerSettingsCommands } from './config/settings.js';
import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../store.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import { isSameUser, resolveUserDisplayName } from '../../../utils/security.js';
import { isSelfParticipant } from '../engine/penalties.js';
import { gt } from '../engine/translations.js';
import { translateTextGatewayWithReason } from '../../../utils/gatewayTranslator.js';

export function registerConfigCommands(registry) {
  registerGreetingsNotesCommands(registry);

  registry.register(
    'report',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      let groupMeta;
      try {
        groupMeta = await session.sock.groupMetadata(groupId);
      } catch (e) {
        logger.error(
          { error: e.message, groupId },
          'Failed to fetch group metadata for report command'
        );
      }

      const adminParticipants = (groupMeta?.participants || []).filter(
        (p) => p.admin === 'admin' || p.admin === 'superadmin'
      );
      const admins = adminParticipants.map((p) => p.id);

      const targetMatches = [
        ...(rawMsg.message?.extendedTextMessage?.contextInfo?.mentionedJid || []),
      ];
      if (
        targetMatches.length === 0 &&
        rawMsg.message?.extendedTextMessage?.contextInfo?.participant
      ) {
        targetMatches.push(rawMsg.message.extendedTextMessage.contextInfo.participant);
      }

      const targetJid = targetMatches.length > 0 ? targetMatches[0] : null;
      const targetId = targetJid ? targetJid.split('@')[0].replace(/\D/g, '') : null;
      const cleanUserId = userId ? userId.split('@')[0].replace(/\D/g, '') : null;

      if (
        !targetJid ||
        (targetId && cleanUserId && targetId === cleanUserId) ||
        isSameUser(userId, targetJid, session)
      ) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.report_self_forbidden'),
          },
          rawMsg
        );
        return;
      }

      if (targetJid && isSameUser(targetJid, session?.sock?.user?.id, session)) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.report_bot_forbidden') },
          rawMsg
        );
        return;
      }

      const cleanedArgs = args.filter((a) => !a.startsWith('@'));
      const text = cleanedArgs.join(' ').trim();
      const reasonText = text ? text : 'No reason provided';

      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!Array.isArray(c.reports)) c.reports = [];

      const reportItem = {
        id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        reporter_id: userId,
        target_id: targetId || null,
        reason: reasonText,
        timestamp: Date.now(),
        status: 'open',
      };
      c.reports.push(reportItem);
      store.groups[groupId] = c;
      saveModerationStore(store);

      let quotedMsg = undefined;
      if (rawMsg.message?.extendedTextMessage?.contextInfo?.stanzaId) {
        quotedMsg = rawMsg;
      }

      const reporterLabel = resolveUserDisplayName(userId, session);
      const targetLabel = targetJid
        ? resolveUserDisplayName(targetJid, session)
        : targetId
          ? `@${targetId}`
          : '';
      const targetMentionStr = targetLabel ? ` against ${targetLabel}` : '';

      const nonBotAdmins = admins.filter((a) => !isSelfParticipant(a, session));
      const targetAdmins = nonBotAdmins.length > 0 ? nonBotAdmins : admins;

      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.report_group_alert', {
            reporter: reporterLabel,
            target: targetMentionStr,
            reason: reasonText,
          }),
          mentions: [
            userId + '@s.whatsapp.net',
            ...(targetJid ? [targetJid] : []),
            ...targetAdmins,
          ],
        },
        quotedMsg
      );

      const groupSubject = groupMeta?.subject || groupId.split('@')[0];
      const dmText = gt(config, 'bot_replies.report_dm', {
        group: groupSubject,
        reporter: userId,
        targetText: targetId ? `🎯 *Target User:* @${targetId}\n` : '',
        reason: reasonText,
        time: new Date(reportItem.timestamp).toLocaleString(),
        groupId,
      });

      for (const adminJid of targetAdmins) {
        if (nonBotAdmins.length > 0 && isSelfParticipant(adminJid, session)) continue;
        try {
          await reply(session, adminJid, {
            text: dmText,
            mentions: [userId + '@s.whatsapp.net', ...(targetJid ? [targetJid] : [])],
          });
        } catch (err) {
          logger.warn(
            { error: err.message, adminJid },
            'Failed to send direct report message to admin'
          );
        }
      }
    },
    { adminOnly: false, help: 'Report a message or user to group admins' }
  );

  /**
   * !setlang <code>: sets the bot reply language of the group (en, de, it, ...).
   * Replies with a localized confirmation message.
   */
  registry.register(
    'setlang',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const prefix = config.commands?.prefix || '!';
      if (args.length === 0) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.cmd_setlang_usage', { prefix }),
          },
          rawMsg
        );
        return;
      }
      const lang = args[0].toLowerCase();
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      c.language = lang;
      if (!c.translation) c.translation = {};
      c.translation.target_lang = lang;
      c.translation.enabled = true;
      store.groups[groupId] = c;
      saveModerationStore(store);
      const langMsg =
        lang === 'de'
          ? `🌐 Botsprache für diese Gruppe wurde auf \`${lang}\` (Deutsch) gesetzt.`
          : lang === 'it'
            ? `🌐 Lingua del bot per questo gruppo impostata su \`${lang}\` (Italiano).`
            : lang === 'fr'
              ? `🌐 Langue du bot pour ce groupe réglée sur \`${lang}\` (Français).`
              : `🌐 Bot language for this group set to \`${lang}\`.`;
      await reply(session, groupId, { text: langMsg }, rawMsg);
    },
    { adminOnly: true, help: 'Set the group bot response language (e.g. en, de)' }
  );

  registry.register(
    'translate',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      let targetLang = config.translation?.target_lang || 'en';
      let textToTranslate = '';

      const quoted =
        rawMsg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation ||
        rawMsg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.extendedTextMessage?.text;

      const supportedLangs = [
        'en',
        'de',
        'es',
        'fr',
        'it',
        'pt',
        'ru',
        'zh',
        'ja',
        'ar',
        'nl',
        'tr',
        'pl',
        'uk',
      ];

      if (quoted) {
        textToTranslate = quoted;
        if (args.length > 0 && supportedLangs.includes(args[0].toLowerCase())) {
          targetLang = args[0].toLowerCase();
        }
      } else if (args.length >= 2 && supportedLangs.includes(args[0].toLowerCase())) {
        targetLang = args[0].toLowerCase();
        textToTranslate = args.slice(1).join(' ');
      } else if (args.length > 0) {
        textToTranslate = args.join(' ');
      }

      if (!textToTranslate || !textToTranslate.trim()) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.translate_prompt_usage', {
              prefix: config.commands?.prefix || '!',
            }),
          },
          rawMsg
        );
        return;
      }

      const { translation, reason } = await translateTextGatewayWithReason(
        textToTranslate,
        targetLang,
        'auto',
        config
      );

      if (translation) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.translate_result_header', {
              targetLang: targetLang.toUpperCase(),
              translation,
            }),
          },
          rawMsg
        );
      } else {
        logger.warn({ reason, targetLang }, 'Manual translation command failed');
        await reply(session, groupId, { text: gt(config, 'bot_replies.translate_failed') }, rawMsg);
      }
    },
    { adminOnly: false, help: 'Translate a message or text', aliases: ['tr'] }
  );

  registry.register(
    'resetwarn',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      const targetMatches = [
        ...(rawMsg.message?.extendedTextMessage?.contextInfo?.mentionedJid || []),
      ];
      if (
        targetMatches.length === 0 &&
        rawMsg.message?.extendedTextMessage?.contextInfo?.participant
      ) {
        targetMatches.push(rawMsg.message.extendedTextMessage.contextInfo.participant);
      }
      if (targetMatches.length === 0) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.resetwarn_mention_prompt') },
          rawMsg
        );
        return;
      }
      const store = loadModerationStore();
      if (!store.warnings) store.warnings = {};
      if (!store.warnings[groupId]) store.warnings[groupId] = {};

      for (const targetJid of targetMatches) {
        const targetId = targetJid.split('@')[0];
        store.warnings[groupId][targetId] = [];
      }
      saveModerationStore(store);
      await reply(session, groupId, { text: gt(config, 'bot_replies.resetwarn_success') }, rawMsg);
    },
    { adminOnly: true, help: 'Reset all warnings for a user', aliases: ['rmwarn'] }
  );

  registry.register(
    'setwarnlimit',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const prefix = config.commands?.prefix || '!';
      if (args.length === 0 || isNaN(parseInt(args[0], 10))) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.usage_setwarnlimit', { prefix }) },
          rawMsg
        );
        return;
      }
      const limit = Math.max(1, Math.min(10, parseInt(args[0], 10)));
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.warnings) c.warnings = {};
      c.warnings.limit = limit;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.warn_limit_set', { limit }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Set group warning threshold limit' }
  );

  registry.register(
    'setwarnaction',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const action = (args[0] || '').toLowerCase();
      const prefix = config.commands?.prefix || '!';
      if (!['kick', 'mute', 'ban', 'remove'].includes(action)) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.usage_setwarnaction', { prefix }) },
          rawMsg
        );
        return;
      }
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.warnings) c.warnings = {};
      c.warnings.action = action;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.warn_action_set', { action: action.toUpperCase() }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Set group warning action upon threshold' }
  );

  registry.register(
    'autotranslate',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      const mode = (args[0] || '').toLowerCase();
      const store = loadModerationStore();
      if (!store.groups[groupId]) {
        store.groups[groupId] = getGroupModerationConfig(groupId);
      }
      const c = store.groups[groupId];
      if (!c.translation) c.translation = {};
      if (mode === 'on' || mode === 'true' || mode === 'enable' || mode === '1') {
        c.translation.enabled = true;
      } else if (mode === 'off' || mode === 'false' || mode === 'disable' || mode === '0') {
        c.translation.enabled = false;
      } else {
        c.translation.enabled = !c.translation.enabled;
      }
      c.translation.mode = c.translation.enabled ? 'auto' : 'manual';
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.auto_translation_toggle', {
            status: c.translation.enabled ? 'ENABLED' : 'DISABLED',
          }),
        },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Toggle auto translation on/off' }
  );

  registerTestsuiteCommand(registry);
  registerFederationCommands(registry);
  registerSecurityCommands(registry);
  registerSettingsCommands(registry);
}
