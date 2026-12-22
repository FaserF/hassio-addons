import { loadModerationStore, getGroupModerationConfig, saveModerationStore } from '../../store.js';
import { reply } from '../../../actions.js';
import { logger } from '../../../../logger.js';
import { sendMissingAdminWarning } from '../../engine/penalties.js';
import { gt } from '../../engine/translations.js';
import {
  trackPinnedMessage,
  untrackPinnedMessage,
  getTrackedPinnedMessages,
  clearTrackedPinnedMessages,
  registerPinCommands,
} from './content_pins.js';
import { registerExportCommand } from './content_export.js';

export {
  trackPinnedMessage,
  untrackPinnedMessage,
  getTrackedPinnedMessages,
  clearTrackedPinnedMessages,
};

export function registerContentCommands(registry) {
  registry.register(
    'del',
    async (session, groupId, userId, args, config, isAdminUser, rawMsg) => {
      const quotedMsg = rawMsg.message?.extendedTextMessage?.contextInfo;
      if (!quotedMsg?.stanzaId) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.delete_reply_required') },
          rawMsg
        );
        return;
      }
      try {
        await session.sock.sendMessage(groupId, {
          delete: {
            remoteJid: groupId,
            fromMe: false,
            id: quotedMsg.stanzaId,
            participant: quotedMsg.participant,
          },
        });
        if (rawMsg.key) {
          await session.sock.sendMessage(groupId, { delete: rawMsg.key });
        }
      } catch (e) {
        const em = (e.message || '').toLowerCase();
        logger.warn({ error: e.message, groupId }, 'Failed to delete message');
        if (
          em.includes('not-authorized') ||
          em.includes('forbidden') ||
          em.includes('admin') ||
          em.includes('permission')
        ) {
          await sendMissingAdminWarning(session, groupId, 'Delete message', rawMsg);
        } else {
          await reply(
            session,
            groupId,
            { text: gt(config, 'bot_replies.delete_failed', { error: e.message }) },
            rawMsg
          );
        }
      }
    },
    { adminOnly: true, aliases: ['delete'], help: 'Delete a replied-to message' }
  );

  registry.register(
    'lock',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      if (args.length === 0) {
        await reply(
          session,
          groupId,
          {
            text: gt(config, 'bot_replies.usage_lock', { prefix: config.commands.prefix }),
          },
          rawMsg
        );
        return;
      }
      const type = args[0].toLowerCase();
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (!c.locks) c.locks = {};
      if (!c.locks[type]) c.locks[type] = { enabled: true, action: 'delete' };
      c.locks[type].enabled = true;
      saveModerationStore(store);
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.type_locked', { type }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Lock a content type (e.g. url, image, sticker, invite, poll)' }
  );

  registry.register(
    'unlock',
    async (session, groupId, userId, args, config, _isAdmin, rawMsg) => {
      if (args.length === 0) {
        await reply(
          session,
          groupId,
          { text: gt(config, 'bot_replies.usage_unlock', { prefix: config.commands.prefix }) },
          rawMsg
        );
        return;
      }
      const type = args[0].toLowerCase();
      const store = loadModerationStore();
      const c = store.groups[groupId] || getGroupModerationConfig(groupId);
      if (c.locks && c.locks[type]) {
        c.locks[type].enabled = false;
        saveModerationStore(store);
      }
      await reply(
        session,
        groupId,
        { text: gt(config, 'bot_replies.type_unlocked', { type }) },
        rawMsg
      );
    },
    { adminOnly: true, help: 'Unlock a content type' }
  );

  registerPinCommands(registry);
  registerExportCommand(registry);
}
