import { loadModerationStore, getGroupModerationConfig } from './store.js';
import { reply } from '../actions.js';
import { logger } from '../../logger.js';
import { gt } from './engine/translations.js';
import { isUserVerified } from './engine/captcha.js';
import { findCommandSuggestions, levenshteinDistance } from './commands/suggestions.js';
import {
  registerAdminCommands,
  parseDuration,
  formatDuration,
  pendingTempActions,
} from './commands/admin.js';
import { registerInfoCommands, LOCK_TYPES } from './commands/info.js';
import { registerConfigCommands } from './commands/config.js';
import {
  BOT_PREFIXES,
  CONFLICTING_COMMANDS,
  extractValidCommandLines,
  executeSingleCommandLine,
} from './commands_executor.js';

// Cooldown map: key `${groupId}:${userId}` -> lastCommandTimestamp
const userCommandCooldowns = new Map();
// Window rate limit map: key `${groupId}:${userId}` -> Array<timestamps>
const userCommandWindows = new Map();

/**
 * Periodically purges stale command rate-limiting entries (>1 hour inactive).
 */
export function cleanupCommandRateLimiters() {
  const now = Date.now();
  for (const [key, ts] of userCommandCooldowns.entries()) {
    if (now - ts > 60 * 60 * 1000) userCommandCooldowns.delete(key);
  }
  for (const [key, arr] of userCommandWindows.entries()) {
    const valid = (arr || []).filter((t) => now - t < 5000);
    if (valid.length === 0) userCommandWindows.delete(key);
    else userCommandWindows.set(key, valid);
  }
}

setInterval(cleanupCommandRateLimiters, 10 * 60 * 1000).unref?.();

export class CommandRegistry {
  constructor() {
    this.commands = {};
    this.primaryCommands = new Set();
  }

  register(cmd, handler, options = {}) {
    this.primaryCommands.add(cmd);
    this.commands[cmd] = {
      name: cmd,
      handler,
      adminOnly: options.adminOnly || false,
      help: options.help || 'No description available.',
      aliases: options.aliases || [],
    };

    if (options.aliases) {
      options.aliases.forEach((alias) => {
        this.commands[alias] = this.commands[cmd];
      });
    }
  }

  getCommand(cmdStr) {
    return this.commands[cmdStr];
  }

  getPrimaryCommandNames() {
    return Array.from(this.primaryCommands);
  }

  getAllCommandNames() {
    return Object.keys(this.commands);
  }
}

export const registry = new CommandRegistry();

// Register all modular commands
registerAdminCommands(registry);
registerInfoCommands(registry);
registerConfigCommands(registry);

export {
  findCommandSuggestions,
  levenshteinDistance,
  parseDuration,
  formatDuration,
  pendingTempActions,
  LOCK_TYPES,
};

export async function processCommand(session, msg, text, senderJid, isAdminUser, groupId) {
  const store = loadModerationStore();
  if (!store.global_enabled) return false;

  const isPrivateChat = !groupId || !groupId.endsWith('@g.us');
  const config = getGroupModerationConfig(groupId) || {};
  const isCommandsEnabled = Boolean(config.enabled && config.commands?.enabled);

  // Gating: In groups, commands require both group moderation and commands to be enabled.
  // In private chats, commands require either moderation & commands to be enabled OR the sender to be an admin (e.g. executing admin commands).
  if (isPrivateChat) {
    if (!isCommandsEnabled && !isAdminUser) {
      return false;
    }
  } else if (!isCommandsEnabled) {
    return false;
  }

  // Verification guard: in group chats, non-admin unverified users cannot execute commands
  if (!isPrivateChat && !isAdminUser && config.greetings?.captcha_enabled) {
    const rawUserId = senderJid ? senderJid.split('@')[0].replace(/\D/g, '') : '';
    if (!rawUserId || !isUserVerified(groupId, rawUserId, session, msg)) {
      logger.debug(
        { groupId, userId: rawUserId },
        'Command skipped: user is not yet verified by captcha'
      );
      return false;
    }
  }

  const prefix = config.commands?.prefix || '!';

  let rawText = (text || '').trim();
  // Strip code block fence wrappers (e.g. ```!locktypes```)
  rawText = rawText
    .replace(/^```[a-z]*\n?/i, '')
    .replace(/\n?```$/i, '')
    .trim();

  if (!rawText) return false;

  // STRICT LOOP & BOT-RESPONSE GUARD:
  // Outgoing messages from bot or self account must NEVER execute prefixless commands or bot response templates
  if (msg?.key?.fromMe) {
    const hasCommandPrefix =
      rawText.startsWith(prefix) || rawText.startsWith('/') || rawText.startsWith('#');
    if (!hasCommandPrefix) {
      return false;
    }
    const isBotResponse = BOT_PREFIXES.some((p) => rawText.startsWith(p));
    if (isBotResponse) return false;
  }

  const validCommandLines = extractValidCommandLines(
    registry,
    rawText,
    prefix,
    groupId,
    config,
    isPrivateChat,
    msg
  );

  if (validCommandLines.length === 0) return false;

  // Rate Limiting & Cooldown Protection for non-admin users
  if (!isAdminUser && !msg?.key?.fromMe) {
    const rawSender = senderJid ? senderJid.split('@')[0].replace(/\D/g, '') : 'anon';
    const userKey = `${groupId || 'dm'}:${rawSender}`;
    const now = Date.now();
    const windowMs = 5000;
    let windowHits = userCommandWindows.get(userKey) || [];
    windowHits = windowHits.filter((t) => now - t < windowMs);

    // Max 3 commands per 5 seconds
    if (windowHits.length >= 3) {
      logger.warn({ userKey }, '⏳ User exceeded command rate limit (cooldown active)');
      await reply(
        session,
        groupId,
        {
          text: gt(config, 'bot_replies.command_cooldown_warning'),
        },
        msg
      );
      return true;
    }

    windowHits.push(now);
    userCommandWindows.set(userKey, windowHits);
    userCommandCooldowns.set(userKey, now);
  }

  const multiCmdEnabled = Boolean(config.commands?.multi_command_enabled);
  // Cap multi-command batch execution to maximum 3 commands per message to prevent spamming
  const linesToProcess = multiCmdEnabled ? validCommandLines.slice(0, 3) : [validCommandLines[0]];

  // Fast path for single command line
  if (linesToProcess.length === 1) {
    return await executeSingleCommandLine(
      registry,
      session,
      msg,
      linesToProcess[0],
      prefix,
      senderJid,
      isAdminUser,
      groupId,
      config
    );
  }

  // Multi-line batch processing with Conflict Detection & Safety Checks
  const commandLinesToExecute = [];
  const detectedConflicts = [];

  for (const line of linesToProcess) {
    const parts = line.slice(prefix.length).trim().split(/\s+/);
    if (parts.length > 0 && parts[0]) {
      const cmdStr = parts[0].replace(/[`'"]/g, '').toLowerCase();
      if (CONFLICTING_COMMANDS.has(cmdStr)) {
        detectedConflicts.push(`${prefix}${cmdStr}`);
      } else {
        commandLinesToExecute.push(line);
      }
    }
  }

  // If conflicting destructive commands were detected in a bulk message, issue a warning and skip them
  if (detectedConflicts.length > 0) {
    await reply(
      session,
      groupId,
      {
        text: gt(config, 'bot_replies.batch_command_conflict_warning', {
          conflicts: detectedConflicts.map((c) => `• ${c}`).join('\n'),
        }),
      },
      msg
    );
  }

  // Execute safe command lines sequentially
  let executedAny = false;
  for (const cmdLine of commandLinesToExecute) {
    const res = await executeSingleCommandLine(
      registry,
      session,
      msg,
      cmdLine,
      prefix,
      senderJid,
      isAdminUser,
      groupId,
      config
    );
    if (res) executedAny = true;
  }

  return executedAny || detectedConflicts.length > 0;
}
