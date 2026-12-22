import { loadTelegramStore } from '../store.js';
import { getTelegramBotClient } from '../bot.js';
import { recordMessageMap, resolveTgMsgFromWa } from '../message_map.js';
import { waToTelegramHtml } from '../format.js';
import { formatHeader } from '../headers.js';
import { sessions } from '../../../session.js';
import { logger } from '../../../logger.js';
import { t } from '../../../locales/loader.js';
import { getGroupModerationConfig } from '../../moderation/store.js';
import { registry } from '../../moderation/commands.js';

export async function syncWhatsAppPinToTelegram(
  waMsgId,
  waJid,
  isPinned = true,
  rawText = '',
  senderName = '',
  groupName = ''
) {
  if (!waMsgId) return;
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const mapped = resolveTgMsgFromWa(waMsgId);
  const mappings = (store.mappings || []).filter(
    (m) =>
      m.enabled &&
      (m.sync_mode === 'bidirectional' || m.sync_mode === 'outbound') &&
      m.sync_pins !== false
  );

  const targetMappings = mappings.filter(
    (m) =>
      (m.wa_jid && m.wa_jid.toLowerCase() === (waJid || '').toLowerCase()) ||
      (mapped?.tgChatId && String(m.tg_chat_id) === String(mapped.tgChatId))
  );

  for (const mapping of targetMappings) {
    const bot = getTelegramBotClient(mapping.bot_id);
    if (!bot) continue;

    let targetTgMsgId = mapped?.tgMsgId ? Number(mapped.tgMsgId) : null;
    let targetTgChatId = mapped?.tgChatId || mapping.tg_chat_id;

    // Fallback: If message was never sent to Telegram (e.g. was a command that was ignored by bridge prefix filter),
    // and is now being pinned, send a representation to Telegram and pin it!
    if (!targetTgMsgId && isPinned) {
      try {
        const isGroupWa = waJid.endsWith('@g.us');
        const isDirectMirror = Boolean(mapping.is_direct_chat_mirror);
        const header = isDirectMirror
          ? ''
          : formatHeader(
              groupName,
              senderName,
              isGroupWa ? mapping.include_group_name : false,
              isGroupWa ? mapping.include_sender_name : false,
              mapping.anonymize_phone_numbers
            );
        let bodyText = rawText;
        if (!bodyText) {
          const tracked = getGroupModerationConfig(waJid)?.pinned_messages?.[waMsgId];
          if (tracked?.text) bodyText = tracked.text;
        }
        if (!bodyText) {
          const mapped = resolveTgMsgFromWa(waMsgId);
          if (mapped?.text) bodyText = mapped.text;
        }
        if (!bodyText) {
          for (const s of sessions.values()) {
            if (s.messageStore && s.messageStore.has(waMsgId)) {
              const storedMsg = s.messageStore.get(waMsgId);
              const mObj = storedMsg?.message;
              const extText =
                mObj?.conversation ||
                mObj?.extendedTextMessage?.text ||
                mObj?.imageMessage?.caption ||
                mObj?.videoMessage?.caption ||
                mObj?.documentMessage?.caption ||
                '';
              if (extText) {
                bodyText = extText;
                break;
              }
            }
          }
        }

        let body = '';
        const groupModCfg = getGroupModerationConfig(waJid);
        const lang = groupModCfg?.language || store.language || 'en';
        if (bodyText && bodyText.trim()) {
          const cleanText = bodyText.trim();
          const cmdMatch = cleanText.match(/^[!/#]\s*([a-zA-Z0-9_]+)/i);
          const cmdName = cmdMatch ? cmdMatch[1].toLowerCase() : null;
          const regCmd = cmdName ? registry.getCommand(cmdName) : null;

          if (regCmd) {
            const localizedHelp =
              t(lang, `bot_replies.cmd_${cmdName}_desc`) ||
              (regCmd.name ? t(lang, `bot_replies.cmd_${regCmd.name}_desc`) : null) ||
              regCmd.help;
            body = t(lang, 'bot_replies.pinned_command_detail', {
              cmd: cleanText,
              help: localizedHelp,
            });
          } else {
            body = waToTelegramHtml(cleanText);
          }
        } else {
          body = t(lang, 'bot_replies.pinned_command_fallback');
        }
        const fullMsg = `${header}${body}`;
        const sent = await bot.sendMessage(
          targetTgChatId,
          fullMsg,
          null,
          mapping.tg_thread_id || null,
          Boolean(mapping.silent_delivery)
        );
        if (sent && sent.message_id) {
          targetTgMsgId = sent.message_id;
          recordMessageMap(
            waMsgId,
            targetTgChatId,
            sent.message_id,
            waJid,
            false,
            senderName,
            '',
            bodyText || fullMsg
          );
        }
      } catch (sendErr) {
        logger.debug(
          { error: sendErr.message },
          'Failed to send unmapped pinned message to Telegram'
        );
      }
    }

    if (!targetTgMsgId) continue;

    try {
      if (isPinned) {
        await bot.pinChatMessage(targetTgChatId, targetTgMsgId, true);
        logger.info(
          { waMsgId, tgChatId: targetTgChatId, tgMsgId: targetTgMsgId },
          '📌 Successfully mirrored WhatsApp pin to Telegram'
        );
      } else {
        await bot.unpinChatMessage(targetTgChatId, targetTgMsgId);
        logger.info(
          { waMsgId, tgChatId: targetTgChatId, tgMsgId: targetTgMsgId },
          '📌 Successfully mirrored WhatsApp unpin to Telegram'
        );
      }
    } catch (err) {
      logger.debug(
        { error: err.message, waMsgId, tgChatId: targetTgChatId, tgMsgId: targetTgMsgId },
        'Failed to pin/unpin Telegram message'
      );
    }
  }
}

export async function syncWhatsAppUnpinAllToTelegram(waJid) {
  if (!waJid) return;
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const mappings = (store.mappings || []).filter(
    (m) =>
      m.enabled &&
      (m.sync_mode === 'bidirectional' || m.sync_mode === 'outbound') &&
      m.sync_pins !== false &&
      m.wa_jid &&
      m.wa_jid.toLowerCase() === waJid.toLowerCase()
  );

  for (const mapping of mappings) {
    const bot = getTelegramBotClient(mapping.bot_id);
    if (!bot) continue;
    try {
      await bot.unpinAllChatMessages(mapping.tg_chat_id);
      logger.info(
        { waJid, tgChatId: mapping.tg_chat_id },
        '📌 Successfully mirrored WhatsApp unpinall to Telegram'
      );
    } catch (err) {
      logger.debug(
        { error: err.message, waJid, tgChatId: mapping.tg_chat_id },
        'Failed to unpin all messages in Telegram chat'
      );
    }
  }
}
