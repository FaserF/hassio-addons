import { loadTelegramStore } from '../store.js';
import { getTelegramBotClient } from '../bot.js';
import {
  resolveWaMsgFromTg,
  resolveTgMsgFromWa,
  removeMessageMap,
} from '../message_map.js';
import { getSession, sessions } from '../../../session.js';
import { logger } from '../../../logger.js';
import {
  syncWhatsAppPinToTelegram,
  syncWhatsAppUnpinAllToTelegram,
} from './mutations_pins.js';
import {
  recentWaEditEvents,
  ignoreWaEditEchoes,
  ignoreTgEditEchoes,
  syncWhatsAppEditToTelegram,
} from './mutations_edit.js';

export {
  recentWaEditEvents,
  ignoreWaEditEchoes,
  ignoreTgEditEchoes,
  syncWhatsAppPinToTelegram,
  syncWhatsAppUnpinAllToTelegram,
  syncWhatsAppEditToTelegram,
};

export async function syncWhatsAppDeleteToTelegram(waMsgId, waJid) {
  if (!waMsgId) return;
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const mapped = resolveTgMsgFromWa(waMsgId);
  if (!mapped || !mapped.tgMsgId || !mapped.tgChatId) return;

  const mappings = (store.mappings || []).filter(
    (m) => m.enabled && (m.sync_mode === 'bidirectional' || m.sync_mode === 'outbound')
  );

  const targetMappings = mappings.filter(
    (m) =>
      (m.wa_jid && m.wa_jid.toLowerCase() === (waJid || '').toLowerCase()) ||
      String(m.tg_chat_id) === String(mapped.tgChatId)
  );

  const listToProcess =
    targetMappings.length > 0
      ? targetMappings
      : (store.mappings || []).filter(
          (m) => m.enabled && String(m.tg_chat_id) === String(mapped.tgChatId)
        );

  for (const mapping of listToProcess) {
    if (mapping.sync_deletions === false || mapping.sync_deletes === false) continue;
    const bot = getTelegramBotClient(mapping.bot_id);
    if (bot) {
      try {
        await bot.deleteMessage(mapped.tgChatId, mapped.tgMsgId);
        logger.info(
          { waMsgId, tgChatId: mapped.tgChatId, tgMsgId: mapped.tgMsgId },
          '🗑️ Successfully mirrored WhatsApp message deletion to Telegram'
        );
      } catch (err) {
        logger.debug(
          { error: err.message, waMsgId, tgChatId: mapped.tgChatId, tgMsgId: mapped.tgMsgId },
          'Failed to delete Telegram message for revoked WhatsApp message'
        );
      }
    }
  }
}

export async function syncTelegramDeleteToWhatsApp(tgChatId, tgMsgId) {
  if (!tgChatId || !tgMsgId) return;
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const mapped = resolveWaMsgFromTg(String(tgChatId), String(tgMsgId));
  if (!mapped || !mapped.waMsgId || !mapped.waJid) return;

  let session = getSession('default');
  if (!session || !session.sock || !session.isConnected) {
    for (const s of sessions.values()) {
      if (s.sock && s.isConnected) {
        session = s;
        break;
      }
    }
  }

  if (session && session.sock && session.isConnected) {
    try {
      await session.sock.sendMessage(mapped.waJid, {
        delete: {
          remoteJid: mapped.waJid,
          fromMe: mapped.fromMe !== undefined ? mapped.fromMe : true,
          id: mapped.waMsgId,
        },
      });
      try {
        const { deleteTranslationIfExists } = await import('../../moderation/engine.js');
        await deleteTranslationIfExists(session, mapped.waJid, mapped.waMsgId);
      } catch (_e) {}
      removeMessageMap(mapped.waMsgId, tgChatId, tgMsgId);
      logger.info(
        { tgChatId, tgMsgId, waMsgId: mapped.waMsgId },
        '🗑️ Successfully mirrored Telegram message deletion to WhatsApp'
      );
    } catch (err) {
      logger.debug(
        { error: err.message, tgChatId, tgMsgId, waMsgId: mapped.waMsgId },
        'Failed to delete WhatsApp message for Telegram delete request'
      );
    }
  }
}

export async function syncWhatsAppReactionToTelegram(waMsgId, waJid, emoji = '') {
  if (!waMsgId) return;
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const mapped = resolveTgMsgFromWa(waMsgId);
  if (!mapped || !mapped.tgMsgId || !mapped.tgChatId) return;

  const mappings = (store.mappings || []).filter(
    (m) =>
      m.enabled &&
      (m.sync_mode === 'bidirectional' || m.sync_mode === 'outbound') &&
      m.sync_reactions !== false
  );

  const targetMappings = mappings.filter(
    (m) =>
      (m.wa_jid && m.wa_jid.toLowerCase() === (waJid || '').toLowerCase()) ||
      String(m.tg_chat_id) === String(mapped.tgChatId)
  );

  const listToProcess = targetMappings.length > 0 ? targetMappings : mappings;

  for (const mapping of listToProcess) {
    const bot = getTelegramBotClient(mapping.bot_id);
    if (bot) {
      try {
        await bot.setMessageReaction(mapped.tgChatId, mapped.tgMsgId, emoji);
        logger.info(
          { waMsgId, tgChatId: mapped.tgChatId, tgMsgId: mapped.tgMsgId, emoji },
          '👍 Successfully synced WhatsApp reaction to Telegram'
        );
      } catch (err) {
        logger.warn(
          { error: err.message, waMsgId, tgChatId: mapped.tgChatId, tgMsgId: mapped.tgMsgId },
          '⚠️ Failed to sync reaction to Telegram'
        );
      }
    }
  }
}
