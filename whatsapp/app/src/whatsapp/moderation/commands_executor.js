import { loadModerationStore, getGroupModerationConfig } from './store.js';
import { reply } from '../actions.js';
import { logger } from '../../logger.js';
import { gt } from './engine/translations.js';
import { findCommandSuggestions } from './commands/suggestions.js';

export const BOT_PREFIXES = [
  '⚠️',
  '🔒',
  '🌐',
  '🟢',
  '🔴',
  '⚡',
  '💬',
  '📌',
  '🔗',
  '❌',
  '✅',
  'ℹ️',
  '🤖',
  '🎲',
  '🎯',
  '🪙',
  '📖',
  '📊',
  '📋',
  '👋',
  '👥',
  '🚫',
  '🎙️',
  'Current ',
  'Welcome ',
  'Goodbye ',
  '*[TEST PACK',
  '---',
];

export const CONFLICTING_COMMANDS = new Set([
  'kick',
  'ban',
  'unban',
  'mute',
  'unmute',
  'promote',
  'demote',
  'lock',
  'unlock',
  'del',
  'delete',
]);

export function extractValidCommandLines(
  registry,
  rawText,
  prefix,
  groupId,
  config,
  isPrivateChat,
  msg
) {
  // Escape prefix for regex
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Match prefix followed by command name, optional @botname (direct or space-separated), and remaining arguments
  const prefixRegex = new RegExp(
    `^(${escapedPrefix}|[!/#])\\s*([a-zA-Z0-9_]+)(?:\\s*@([a-zA-Z0-9_]+))?(?:\\s+(.*)|$)`,
    'i'
  );

  // Split into lines to support multi-line command blocks
  const rawLines = rawText
    .split('\n')
    .map((l) =>
      l
        .trim()
        .replace(/^['"`\s]+|['"`\s]+$/g, '')
        .trim()
    )
    .filter((l) => l.length > 0);

  // If text is a regular conversation or paragraph (not starting with a command or containing mostly non-command lines), do not treat as command block
  const validCommandLines = [];
  for (const line of rawLines) {
    const match = line.match(prefixRegex);
    if (match) {
      const usedPrefix = match[1];
      const cmdName = match[2].toLowerCase();
      const restArgs = match[4] ? match[4].trim() : '';
      const normalizedCmd = `${usedPrefix}${cmdName}${restArgs ? ' ' + restArgs : ''}`.trim();
      const currentStore = loadModerationStore();
      const currentGroupCfg = getGroupModerationConfig(groupId) || {};
      const currentNotes = currentGroupCfg.notes || currentStore.groups?.[groupId]?.notes || {};
      const currentCustom = currentGroupCfg.commands?.custom_commands || [];
      const isCustom = currentCustom.some(
        (c) => c.command.toLowerCase().replace(/^[!/#]+/, '') === cmdName
      );

      // Ignore hashtag lines if they do not match any saved note
      if (usedPrefix === '#' && !currentNotes[cmdName]) {
        continue;
      }

      // Check if command is known, is a saved note, is custom, or line is strictly a single short command line
      if (
        registry.getCommand(cmdName) !== undefined ||
        Boolean(currentNotes[cmdName]) ||
        isCustom ||
        rawLines.length === 1
      ) {
        validCommandLines.push(normalizedCmd);
      }
    } else if (isPrivateChat && !msg?.key?.fromMe) {
      // In private chat, only allow explicit incoming user commands without prefix if enabled in config and matches safe commands
      const allowPrefixlessPrivate = Boolean(
        config.commands?.allow_prefixless_private || config.allow_prefixless_private_commands
      );
      if (allowPrefixlessPrivate) {
        const firstWord = line.split(/\s+/)[0].replace(/@.*$/, '').toLowerCase();
        const safePrefixless = new Set(['help', 'info', 'ping', 'status', 'rules', 'about']);
        if (safePrefixless.has(firstWord) && registry.getCommand(firstWord) !== undefined) {
          validCommandLines.push(`${prefix}${line}`);
        }
      }
    }
  }

  return validCommandLines;
}

export async function executeSingleCommandLine(
  registry,
  session,
  msg,
  lineText,
  prefix,
  senderJid,
  isAdminUser,
  groupId,
  config
) {
  const cleanLine = lineText.replace(/^[!/#]+/, '');
  const parts = cleanLine.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === '') return false;

  const cmdStr = parts[0].replace(/[`'"]/g, '').toLowerCase();
  const args = parts.slice(1).map((a) => a.replace(/^[`'"]+|[`'"]+$/g, ''));

  const command = registry.getCommand(cmdStr);
  if (!command) {
    // Check saved group notes (e.g. #testnote, !testnote, !get testnote)
    const store = loadModerationStore();
    const groupNotes = config.notes || store.groups?.[groupId]?.notes || {};
    if (groupNotes && groupNotes[cmdStr]) {
      await reply(session, groupId, { text: groupNotes[cmdStr] }, msg);
      return true;
    }

    // If input was a hashtag (#something) that does not match a note or command, ignore it unless '#' is the configured prefix
    if (lineText.startsWith('#') && prefix !== '#') {
      return false;
    }

    // Check custom mapped commands
    const customCmds = config.commands?.custom_commands || [];
    const customMatch = customCmds.find(
      (c) => c.command.toLowerCase().replace(/^[!/#]+/, '') === cmdStr
    );
    if (customMatch) {
      if (customMatch.admin_only && !isAdminUser) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.permission_denied_admin_only', {
              cmd: `${prefix}${cmdStr}`,
            }),
          },
          msg
        );
        return true;
      }

      const cmdType = customMatch.type || 'auto_reply';

      if (cmdType === 'auto_reply') {
        await reply(session, groupId, { text: customMatch.response }, msg);
        return true;
      }

      if (cmdType === 'webhook') {
        logger.info(
          { groupId, cmdStr, userId: senderJid },
          '🏠 Custom webhook command triggered — forwarding to HA/Webhook handler, no auto-reply'
        );
        return false;
      }

      if (cmdType === 'alias') {
        const aliasTarget = (customMatch.alias_of || '').toLowerCase().replace(/^[!/#]+/, '');
        if (aliasTarget) {
          logger.info(
            { groupId, cmdStr, aliasTarget },
            '🔗 Custom alias command — redirecting to target'
          );
          const aliasCmd = registry.getCommand(aliasTarget);
          if (aliasCmd) {
            return aliasCmd.handler({
              session,
              msg,
              groupId,
              args,
              personJid: senderJid,
              isAdminUser,
              config,
              prefix,
            });
          }
          const aliasCmds = config.commands?.custom_commands || [];
          const aliasCustomMatch = aliasCmds.find(
            (c) =>
              c.command.toLowerCase().replace(/^[!/#]+/, '') === aliasTarget &&
              c.command !== customMatch.command
          );
          if (aliasCustomMatch && (aliasCustomMatch.type || 'auto_reply') === 'auto_reply') {
            await reply(session, groupId, { text: aliasCustomMatch.response }, msg);
            return true;
          }
        }
        return true;
      }

      return true;
    }

    const allBuiltIn = registry.getAllCommandNames();
    const allCustom = (config.commands?.custom_commands || []).map((c) =>
      c.command.toLowerCase().replace(/^[!/#]+/, '')
    );
    const allCmds = Array.from(new Set([...allBuiltIn, ...allCustom]));
    const suggestions = findCommandSuggestions(cmdStr, allCmds, 3);

    const isPrivateChat = !groupId || !groupId.endsWith('@g.us');
    if (isAdminUser || isPrivateChat || suggestions.length > 0) {
      let suggestText = '';
      if (suggestions.length > 0) {
        suggestText = `\n\n${gt(config, 'bot_replies.did_you_mean')}\n${suggestions.map((s) => `• \`${prefix}${s}\``).join('\n')}`;
      }

      const unknownTitle = gt(config, 'bot_replies.unknown_command_title');
      const unknownDesc = gt(config, 'bot_replies.unknown_command_desc', {
        cmd: `${prefix}${cmdStr}`,
      });
      const helpHint = gt(config, 'bot_replies.type_help_hint', { prefix });

      await reply(
        session,
        groupId,
        {
          text: `${unknownTitle}\n${unknownDesc}${suggestText}\n\n${helpHint}`,
        },
        msg
      );
      return true;
    }
    return false;
  }

  const disabledCmds = config.commands?.disabled_commands || [];
  if (disabledCmds.includes(cmdStr)) {
    await reply(
      session,
      groupId,
      {
        text: gt(config, 'bot_replies.command_disabled', { cmd: `${prefix}${cmdStr}` }),
      },
      msg
    );
    return true;
  }

  const userId = senderJid.split('@')[0];

  if (command.adminOnly && !isAdminUser) {
    await reply(
      session,
      groupId,
      {
        text: gt(config, 'bot_replies.permission_denied_admin_only', {
          cmd: `${prefix}${cmdStr}`,
        }),
      },
      msg
    );
    return true;
  }

  try {
    logger.info(`⚡ Executing command: ${prefix}${cmdStr} by ${userId} in ${groupId}`);
    const freshConfig = getGroupModerationConfig(groupId);
    await command.handler(session, groupId, userId, args, freshConfig, isAdminUser, msg);
  } catch (err) {
    logger.error({ error: err.message }, `Error executing command ${cmdStr}`);
    await reply(session, groupId, { text: gt(config, 'bot_replies.command_execution_error') }, msg);
  }

  return true;
}
