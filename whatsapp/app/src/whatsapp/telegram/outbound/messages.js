import { loadTelegramStore } from '../store.js';
import { getTelegramBotClient } from '../bot.js';
import { recordMessageMap, resolveTgMsgFromWa } from '../message_map.js';
import { waToTelegramHtml } from '../format.js';
import { applyRegexReplacements } from '../regex.js';
import { formatHeader } from '../headers.js';
import { logger } from '../../../logger.js';
import { getGroupModerationConfig, loadModerationStore } from '../../moderation/store.js';
import { translateTextGatewayWithReason } from '../../../utils/gatewayTranslator.js';
import { activeDiagnosticChats } from '../../actions.js';
import { sendSpecialMessageToTelegram } from './messages_special.js';
import { sendMediaOrTextToTelegram } from './messages_media.js';

const recentWaSyncMessages = new Map(); // key: waMsgId -> timestamp

export async function syncWhatsAppToTelegram(
  msg,
  waJid,
  groupName,
  senderName,
  textContent,
  mediaUrl = null,
  mediaPath = null,
  mediaType = null
) {
  const store = loadTelegramStore();
  if (!store.enabled) return;

  const waMsgId = msg.key?.id;
  if (waMsgId) {
    const now = Date.now();
    if (recentWaSyncMessages.has(waMsgId) && now - recentWaSyncMessages.get(waMsgId) < 10000) {
      logger.debug(
        { waMsgId },
        'Skipping duplicate WhatsApp to Telegram sync for identical waMsgId'
      );
      return;
    }
    recentWaSyncMessages.set(waMsgId, now);
    if (recentWaSyncMessages.size > 2000) {
      for (const [k, ts] of recentWaSyncMessages.entries()) {
        if (now - ts > 30000) recentWaSyncMessages.delete(k);
      }
    }
  }

  // Check central missed_messages recovery window from moderation store
  const modStore = loadModerationStore();
  const missedCfg = modStore.missed_messages || { enabled: true, lookback_hours: 3 };
  if (msg.messageTimestamp) {
    const rawTs = Number(msg.messageTimestamp?.low || msg.messageTimestamp);
    if (rawTs && !isNaN(rawTs)) {
      const msgTimeMs = rawTs > 1e11 ? rawTs : rawTs * 1000;
      if (missedCfg.enabled === false) {
        // If missed messages recovery is disabled, only allow messages within last 2 minutes
        const ageMs = Date.now() - msgTimeMs;
        if (ageMs > 120000) return;
      } else {
        const lookbackHours = Math.max(0.5, Number(missedCfg.lookback_hours) || 3);
        const maxAgeMs = lookbackHours * 60 * 60 * 1000;
        const ageMs = Date.now() - msgTimeMs;
        if (ageMs > maxAgeMs) {
          logger.info(
            {
              waMsgId,
              ageSeconds: Math.round(ageMs / 1000),
              maxAgeSeconds: Math.round(maxAgeMs / 1000),
            },
            '⏳ Skipping outdated offline WhatsApp message beyond central recovery window'
          );
          return;
        }
      }
    }
  }

  // Find active mappings for this WhatsApp JID
  const mappings = (store.mappings || []).filter(
    (m) =>
      m.enabled &&
      m.wa_jid &&
      m.wa_jid.toLowerCase() === waJid.toLowerCase() &&
      (m.sync_mode === 'bidirectional' || m.sync_mode === 'outbound')
  );

  if (waMsgId) {
    const isBotEcho = resolveTgMsgFromWa(waMsgId);
    if (isBotEcho && isBotEcho.fromMe === true && msg.key?.fromMe) return; // Prevent echo loop only if bot itself sent it
  }

  // Handle WhatsApp Reactions immediately before text / media guards
  const reactionObj =
    msg.message?.reactionMessage ||
    msg.message?.ephemeralMessage?.message?.reactionMessage ||
    msg.message?.viewOnceMessage?.message?.reactionMessage;
  if (reactionObj) {
    const targetWaMsgId = reactionObj.key?.id;
    const emoji = reactionObj.text || '';
    if (targetWaMsgId) {
      const mappedRecord = resolveTgMsgFromWa(targetWaMsgId);
      if (mappedRecord && mappedRecord.tgMsgId) {
        for (const mapping of mappings) {
          if (mapping.sync_reactions !== false) {
            const bot = getTelegramBotClient(mapping.bot_id);
            if (bot) {
              bot
                .setMessageReaction(mapping.tg_chat_id, mappedRecord.tgMsgId, emoji)
                .catch((err) => {
                  logger.warn({ error: err.message }, '⚠️ Failed to sync reaction to Telegram');
                });
            }
          }
        }
      }
    }
    return; // Reactions handled, do not send as a text message
  }

  // Guard against blank/empty messages without media (e.g. unhandled protocol nodes)
  const hasMedia = Boolean(mediaUrl || mediaPath || mediaType);
  if (!hasMedia && (!textContent || !textContent.trim())) {
    return;
  }

  const contextInfo =
    msg.message?.extendedTextMessage?.contextInfo ||
    msg.message?.imageMessage?.contextInfo ||
    msg.message?.videoMessage?.contextInfo ||
    msg.message?.documentMessage?.contextInfo ||
    msg.message?.audioMessage?.contextInfo;
  const quotedWaId = contextInfo?.stanzaId;
  let replyToTgMsgId = null;
  let quotedTextFallback = '';
  if (quotedWaId) {
    const mapRecord = resolveTgMsgFromWa(quotedWaId);
    if (mapRecord) {
      replyToTgMsgId = mapRecord.tgMsgId;
    } else {
      // Fallback: If original WA message is missing from mapping cache, extract quote snippet
      const qText =
        contextInfo?.quotedMessage?.conversation ||
        contextInfo?.quotedMessage?.extendedTextMessage?.text ||
        contextInfo?.quotedMessage?.imageMessage?.caption ||
        '';
      const qParticipant = contextInfo?.participant ? contextInfo.participant.split('@')[0] : '';
      if (qText || qParticipant) {
        const qSender = qParticipant ? `<b>${qParticipant}</b>: ` : '';
        const snippet = qText ? (qText.length > 80 ? `${qText.substring(0, 80)}...` : qText) : '';
        quotedTextFallback = `<blockquote>${qSender}${waToTelegramHtml(snippet)}</blockquote>\n`;
      }
    }
  }

  const isFromMe = Boolean(msg.key?.fromMe);
  const isDiag = activeDiagnosticChats.has(waJid);

  for (const mapping of mappings) {
    if (isFromMe && !mapping.sync_self_messages && !isDiag) {
      continue;
    }
    const bot = getTelegramBotClient(mapping.bot_id);
    if (!bot) continue;
    if (mapping.ignore_command_prefixes && textContent && !isDiag) {
      const cleanText = textContent.trim();
      const prefixes = String(mapping.ignore_command_prefixes)
        .split(/[,;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (prefixes.some((p) => cleanText.startsWith(p))) {
        continue;
      }
    }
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

      let effectiveText = textContent;
      const groupModCfg = getGroupModerationConfig(waJid);
      const isTranslateActive =
        Boolean(mapping.translate_wa_to_tg) ||
        (groupModCfg?.translation?.enabled !== false &&
          (groupModCfg?.translation?.mode === 'auto' ||
            groupModCfg?.translation?.mode === 'forwards'));

      let translationBanner = '';
      if (isTranslateActive && textContent && textContent.trim()) {
        try {
          const targetLang =
            mapping.translate_wa_to_tg_lang ||
            groupModCfg?.translation?.target_lang ||
            groupModCfg?.language ||
            'en';
          const provider = groupModCfg?.translation?.provider || 'auto';
          const transRes = await translateTextGatewayWithReason(
            textContent,
            targetLang,
            provider,
            groupModCfg
          );
          if (
            transRes?.translation &&
            transRes.translation.trim() &&
            transRes.translation.trim().toLowerCase() !== textContent.trim().toLowerCase()
          ) {
            const srcBadge =
              transRes.sourceLang && transRes.sourceLang !== '?' && transRes.sourceLang !== 'auto'
                ? `${transRes.sourceLang.toUpperCase()} → `
                : '';
            const provBadge = transRes.providerName
              ? ` • ${transRes.providerName}`
              : transRes.provider
                ? ` • ${transRes.provider}`
                : '';
            translationBanner = `🌐 <i>[${srcBadge}${targetLang.toUpperCase()}${provBadge}]</i>\n`;
            effectiveText = transRes.translation;
          }
        } catch (transErr) {
          logger.debug({ err: transErr.message }, 'Failed to translate WA->TG message');
        }
      }

      let processedText = applyRegexReplacements(effectiveText, mapping.regex_replacements || []);
      const formattedBody =
        mapping.convert_formatting !== false
          ? waToTelegramHtml(processedText)
          : processedText || '';
      const fullText = `${header}${quotedTextFallback}${translationBanner}${formattedBody}`;

      const silent = Boolean(mapping.silent_delivery);
      const threadId = mapping.tg_thread_id || null;

      const specialRes = await sendSpecialMessageToTelegram({
        bot,
        mapping,
        msg,
        mediaType,
        header,
        fullText,
        isDirectMirror,
        replyToTgMsgId,
        threadId,
        silent,
        store,
      });
      if (specialRes.skipContinue) {
        continue;
      }

      let tgResult = specialRes.tgResult;
      if (!tgResult) {
        tgResult = await sendMediaOrTextToTelegram({
          bot,
          mapping,
          mediaPath,
          mediaUrl,
          mediaType,
          fullText,
          replyToTgMsgId,
          threadId,
          silent,
        });
      }

      const sentTgMsgId = tgResult?.message_id || tgResult?.result?.message_id;
      if (sentTgMsgId && waMsgId) {
        const senderJid = msg.key?.participant || (isFromMe ? '' : waJid);
        recordMessageMap(
          waMsgId,
          mapping.tg_chat_id,
          sentTgMsgId,
          waJid,
          isFromMe,
          senderName,
          senderJid,
          textContent,
          'wa'
        );
      }
    } catch (err) {
      logger.error(
        { error: err.message, waJid, tgChatId: mapping.tg_chat_id },
        '❌ Error syncing WA message to Telegram'
      );
    }
  }
}
