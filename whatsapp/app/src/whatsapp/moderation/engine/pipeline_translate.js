import {
  translateTextGatewayWithReason,
  isTranslationHeaderText,
} from '../../../utils/gatewayTranslator.js';
import { reply } from '../../actions.js';
import { logger } from '../../../logger.js';
import {
  gt,
  recordTranslationMap,
  shouldSkipDuplicateTranslation,
  recordRecentTranslation,
} from './translations.js';
import { isSameUser } from '../../../utils/security.js';

export async function handleAutoTranslation({
  session,
  groupId,
  text,
  event,
  rawMsg,
  store,
  config,
  isTranslationActive,
}) {
  const isTranslationHeader = isTranslationHeaderText(text);

  const botUserJid = session?.sock?.user?.id || session?.user?.id || null;
  const isBotSender =
    rawMsg?.key?.fromMe ||
    event.from_me ||
    (botUserJid &&
      (isSameUser(botUserJid, event.sender, session) ||
        isSameUser(botUserJid, rawMsg?.key?.participant || rawMsg?.key?.remoteJid, session)));

  const isSyntheticMessage =
    isBotSender ||
    isTranslationHeader ||
    event.media_type === 'location' ||
    event.media_type === 'contact' ||
    event.media_type === 'poll' ||
    event.media_type === 'poll_update' ||
    event.media_type === 'pollCreation' ||
    event.media_type === 'sticker' ||
    event.media_type === 'buttons' ||
    event.media_type === 'list' ||
    event.media_type === 'interactive' ||
    event.media_type === 'protocol' ||
    event.type === 'poll' ||
    event.type === 'poll_update' ||
    event.type === 'location' ||
    event.type === 'contact' ||
    event.type === 'reaction' ||
    event.eventType === 'poll_update' ||
    /^(📍\s*\[|👤\s*\[|📊\s*\[|🔘\s*\[|📋\s*\[|🗳️\s*|📅\s*\*?\[|🧪\s*\*?\[?Diagnostic|🤖\s*\*?WhatsApp|🏁\s*\*?Diagnostic|⚠️\s*\*?Bot|🛡️|📜\s*\*?Rules|⏳|🌴\s*\*?Automated|🌐\s*\*?Auto)/i.test(
      text
    ) ||
    /^[!/#.?$]\w+/i.test(text) ||
    /^https?:\/\/\S+$/i.test(text.trim()) ||
    /^[\d\s+\-().]+$/.test(text.trim());

  if (!isTranslationActive || isSyntheticMessage || !text || text.trim().length <= 2) {
    return;
  }

  const targetLang = config.translation?.target_lang || 'en';
  const provider = config.translation?.provider || 'auto';

  if (shouldSkipDuplicateTranslation(groupId, text, targetLang, 120000)) {
    logger.info(
      { groupId, textSnippet: text.slice(0, 40) },
      'ℹ️ Skipping auto-translation: identical message was already translated recently'
    );
    return;
  }

  logger.info(
    { groupId, textSnippet: text.slice(0, 40), targetLang, provider },
    '🌐 Processing auto-translation for group message'
  );

  const transResult =
    provider === 'ai'
      ? await (async () => {
          const { processAiModeration } = await import('../ai.js');
          return processAiModeration(text, config.ai || {}, store.gemini_api_key, 'translate', {
            targetLang,
          });
        })()
      : await translateTextGatewayWithReason(text, targetLang, provider, config);

  if (
    transResult?.translation &&
    transResult.translation.trim().toLowerCase() !== text.trim().toLowerCase()
  ) {
    const srcCode = (transResult.sourceLang || transResult.detectedSource || '?').toLowerCase();
    const dstCode = targetLang.toLowerCase();

    // Skip translation if detected source language is already the target language
    if (srcCode !== '?' && srcCode === dstCode) {
      logger.info(
        { srcCode, dstCode },
        'Skipping auto-translation: source language matches target language'
      );
      return;
    }

    const header = gt(config, 'bot_replies.auto_translation_header', {
      src: srcCode.toUpperCase(),
      dst: dstCode.toUpperCase(),
    });
    const provBadge = transResult.providerName
      ? `\n\n_🌐 [${transResult.providerName}]_`
      : transResult.provider
        ? `\n\n_🌐 [${transResult.provider}]_`
        : '';
    const sentTransMsg = await reply(
      session,
      groupId,
      { text: `${header}\n\n"${transResult.translation}"${provBadge}` },
      rawMsg,
      { skipSpamGuard: true }
    );
    if (sentTransMsg?.key?.id && rawMsg?.key?.id) {
      recordTranslationMap(groupId, rawMsg.key.id, sentTransMsg.key.id, sentTransMsg.key);
      recordRecentTranslation(groupId, text, targetLang);
    }
    logger.info(
      { groupId, src: srcCode, dst: dstCode },
      '✅ Auto-translation successfully sent to group'
    );
  } else {
    logger.info(
      {
        textSnippet: text.slice(0, 40),
        reason: transResult?.reason || 'Translation matched original text or returned empty',
      },
      'ℹ️ Auto-translation skipped: no distinct translation produced'
    );
  }
}
