import { loadTelegramStore, updateCachedChat } from '../store.js';
import { getTelegramBotClient } from '../bot.js';
import { telegramToWaFormatting } from '../format.js';
import { formatHeader } from '../headers.js';
import { logger } from '../../../logger.js';
import { ignoreTgEditEchoes } from '../outbound/mutations.js';
import { getGroupModerationConfig, loadModerationStore } from '../../moderation/store.js';
import { translateTextGatewayWithReason } from '../../../utils/gatewayTranslator.js';
import { getMediaPlaceholderText } from './media_placeholder.js';
import {
  findConnectedWaSession,
  handlePollAnswerUpdate,
  handleCallbackQueryUpdate,
  handlePollUpdate,
  handleMessageReactionUpdate,
} from './special_updates.js';
import { extractInboundMediaPayload, resolveQuoteContext } from './media_extractor.js';
import { handleUnpinPrefixCommand, handleInboundSlashCommand } from './commands.js';
import { handleInboundPinMessage, handleInboundEditMessage } from './mutations.js';
import { buildWaContent, dispatchWaContent } from './sender.js';

export { getMediaPlaceholderText };

const lastUpdateIds = new Map();
let isProcessingTelegramUpdates = false;

export async function processTelegramUpdates() {
  if (isProcessingTelegramUpdates) return;
  isProcessingTelegramUpdates = true;
  try {
    const store = loadTelegramStore();
    if (!store.enabled) return;

    const bots = (store.bots || []).filter((b) => b.enabled && b.token);
    if (bots.length === 0) return;

    for (const botConfig of bots) {
      const bot = getTelegramBotClient(botConfig.id);
      if (!bot) continue;

      let lastUpdateId = lastUpdateIds.get(botConfig.id) || 0;

      try {
        const updates = await bot.request('getUpdates', {
          offset: lastUpdateId + 1,
          limit: 50,
          timeout: 0,
          allowed_updates: [
            'message',
            'edited_message',
            'channel_post',
            'edited_channel_post',
            'callback_query',
            'message_reaction',
            'message_reaction_count',
            'poll',
            'poll_answer',
          ],
        });

        if (!Array.isArray(updates) || updates.length === 0) continue;

        for (const update of updates) {
          lastUpdateId = Math.max(lastUpdateId, update.update_id);
          lastUpdateIds.set(botConfig.id, lastUpdateId);

          if (update.poll_answer) {
            await handlePollAnswerUpdate(update, store, botConfig);
            continue;
          }
          if (update.callback_query) {
            await handleCallbackQueryUpdate(update, store, botConfig);
            continue;
          }
          if (update.poll) {
            await handlePollUpdate(update, store, botConfig);
            continue;
          }
          if (update.message_reaction) {
            await handleMessageReactionUpdate(update, store, botConfig);
            continue;
          }

          const isEdit = Boolean(update.edited_message || update.edited_channel_post);
          const msg =
            update.message ||
            update.channel_post ||
            update.edited_message ||
            update.edited_channel_post;
          if (!msg || !msg.chat) continue;

          if (isEdit && ignoreTgEditEchoes.has(String(msg.message_id))) {
            ignoreTgEditEchoes.delete(String(msg.message_id));
            logger.debug(
              { tgMsgId: msg.message_id },
              'Ignoring Telegram edit event echo from WhatsApp bridge'
            );
            continue;
          }

          updateCachedChat(msg.chat, botConfig.id);

          const tgChatId = String(msg.chat.id);
          const mappings = (store.mappings || []).filter(
            (m) =>
              m.enabled &&
              String(m.tg_chat_id) === tgChatId &&
              (!m.bot_id || m.bot_id === botConfig.id) &&
              (m.sync_mode === 'bidirectional' || m.sync_mode === 'inbound')
          );

          if (mappings.length === 0) continue;

          // Check central missed_messages recovery window from moderation store
          const modStore = loadModerationStore();
          const missedCfg = modStore.missed_messages || { enabled: true, lookback_hours: 3 };
          if (msg.date) {
            const msgTimeMs = Number(msg.date) * 1000;
            if (missedCfg.enabled === false) {
              const ageMs = Date.now() - msgTimeMs;
              if (ageMs > 120000) continue;
            } else {
              const lookbackHours = Math.max(0.5, Number(missedCfg.lookback_hours) || 3);
              const maxAgeMs = lookbackHours * 60 * 60 * 1000;
              const ageMs = Date.now() - msgTimeMs;
              if (ageMs > maxAgeMs) {
                logger.info(
                  {
                    tgMsgId: msg.message_id,
                    ageSeconds: Math.round(ageMs / 1000),
                    maxAgeSeconds: Math.round(maxAgeMs / 1000),
                  },
                  '⏳ Skipping outdated offline Telegram message beyond central recovery window'
                );
                continue;
              }
            }
          }

          const senderName = msg.from
            ? `${msg.from.first_name || ''} ${msg.from.last_name || ''}`.trim() ||
              msg.from.username ||
              'Telegram User'
            : msg.chat.title || 'Telegram';
          let tgText = msg.text || msg.caption || '';
          const mediaPayload = await extractInboundMediaPayload(msg, bot, store, tgChatId);

          if (
            !tgText &&
            !mediaPayload &&
            !msg.new_chat_members &&
            !msg.left_chat_member &&
            !msg.pinned_message
          ) {
            continue;
          }
          const { replyToTgId, quotedWaMsgId, tgQuoteSnippet } = resolveQuoteContext(msg, tgChatId);

          for (const mapping of mappings) {
            const isSystemMsg = Boolean(msg.new_chat_members || msg.left_chat_member);
            const isPinMsg = Boolean(msg.pinned_message);
            if (isSystemMsg && mapping.sync_system_events === false) continue;
            if (isPinMsg && mapping.sync_pins === false) continue;

            const groupModCfg = getGroupModerationConfig(mapping.wa_jid);
            const mappingLang = groupModCfg?.language || 'en';
            const effectiveTgText = tgText || getMediaPlaceholderText(msg, mappingLang);

            if (
              effectiveTgText &&
              (effectiveTgText.trim().startsWith('/unpin') ||
                effectiveTgText.trim().startsWith('!unpin'))
            ) {
              await handleUnpinPrefixCommand({
                msg,
                mapping,
                botConfig,
                tgChatId,
                effectiveTgText,
              });
              continue;
            }

            if (mapping.ignore_command_prefixes && effectiveTgText) {
              const cleanText = effectiveTgText.trim();
              const prefixes = String(mapping.ignore_command_prefixes)
                .split(/[,;\s]+/)
                .map((s) => s.trim())
                .filter(Boolean);
              if (!prefixes.includes('/')) {
                prefixes.push('/');
              }
              if (prefixes.some((p) => cleanText.startsWith(p))) {
                continue;
              }
            }

            const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';
            const isDirectMirror = mapping.header_mode === 'direct_mirror';
            const rawHeader = isDirectMirror
              ? ''
              : formatHeader(
                  isGroupChat ? msg.chat.title : null,
                  senderName,
                  mapping.include_group_name,
                  isGroupChat ? mapping.include_sender_name : false
                );
            const cleanHeader = rawHeader.replace(/<\/?b>/g, '');
            const entities = msg.entities || msg.caption_entities || null;
            let formattedTgText =
              mapping.convert_formatting !== false
                ? telegramToWaFormatting(effectiveTgText, entities)
                : effectiveTgText;

            const isTranslateActive =
              Boolean(mapping.translate_tg_to_wa) ||
              (groupModCfg?.translation?.enabled !== false &&
                (groupModCfg?.translation?.mode === 'auto' ||
                  groupModCfg?.translation?.mode === 'forwards'));

            if (
              isTranslateActive &&
              effectiveTgText &&
              effectiveTgText.trim() &&
              !isSystemMsg &&
              !isPinMsg &&
              !effectiveTgText.startsWith('[')
            ) {
              try {
                const targetLang =
                  mapping.translate_tg_to_wa_lang ||
                  groupModCfg?.translation?.target_lang ||
                  mappingLang;
                const provider = groupModCfg?.translation?.provider || 'auto';
                const transRes = await translateTextGatewayWithReason(
                  effectiveTgText,
                  targetLang,
                  provider,
                  groupModCfg
                );
                if (
                  transRes?.translation &&
                  transRes.translation.trim() &&
                  transRes.translation.trim().toLowerCase() !== effectiveTgText.trim().toLowerCase()
                ) {
                  const srcBadge =
                    transRes.sourceLang &&
                    transRes.sourceLang !== '?' &&
                    transRes.sourceLang !== 'auto'
                      ? `${transRes.sourceLang.toUpperCase()} → `
                      : '';
                  const provBadge = transRes.providerName
                    ? ` • ${transRes.providerName}`
                    : transRes.provider
                      ? ` • ${transRes.provider}`
                      : '';
                  const note = `🌐 _[${srcBadge}${targetLang.toUpperCase()}${provBadge}]_\n`;
                  formattedTgText = `${note}${transRes.translation}`;
                }
              } catch (transErr) {
                logger.debug({ err: transErr.message }, 'Failed to translate TG->WA message');
              }
            }

            const outboundWaText = `${cleanHeader}${tgQuoteSnippet}${formattedTgText}`;
            const session = findConnectedWaSession();
            if (session && session.sock && session.isConnected) {
              try {
                if (isPinMsg) {
                  await handleInboundPinMessage({
                    msg,
                    tgChatId,
                    tgText,
                    mapping,
                    session,
                    cleanHeader,
                    senderName,
                  });
                  continue;
                }
                if (isEdit) {
                  await handleInboundEditMessage({
                    msg,
                    tgChatId,
                    mapping,
                    session,
                    groupModCfg,
                    store,
                    cleanHeader,
                    tgQuoteSnippet,
                    effectiveTgText,
                    formattedTgText,
                    outboundWaText,
                    senderName,
                  });
                  continue;
                }
                if (
                  await handleInboundSlashCommand({
                    msg,
                    tgText,
                    replyToTgId,
                    tgChatId,
                    mapping,
                    session,
                    bot,
                  })
                ) {
                  continue;
                }
                const sendOptions = {};
                if (quotedWaMsgId) {
                  sendOptions.quoted = { key: { remoteJid: mapping.wa_jid, id: quotedWaMsgId } };
                }
                const waContent = buildWaContent({ msg, mapping, mediaPayload, outboundWaText });
                await dispatchWaContent({
                  session,
                  mapping,
                  mediaPayload,
                  waContent,
                  outboundWaText,
                  sendOptions,
                  tgChatId,
                  msg,
                  senderName,
                });
              } catch (waErr) {
                logger.error(
                  { error: waErr.message, waJid: mapping.wa_jid },
                  '❌ Error syncing Telegram message to WhatsApp'
                );
              }
            }
          }
        }
      } catch (err) {
        logger.warn(
          { error: err.message, botId: botConfig.id },
          '⚠️ Error polling Telegram updates'
        );
      }
    }
  } finally {
    isProcessingTelegramUpdates = false;
  }
}
