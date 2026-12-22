import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { logger } from '../logger.js';
import { getGroupModerationConfig } from '../whatsapp/moderation/store.js';
import { reply } from '../whatsapp/actions.js';
import { resolveEffectiveGeminiKey, resolveEffectiveOpenAIKey } from '../ha.js';
import {
  recordSttError,
  getRecentSttErrors,
  formatNetworkError,
  detectLanguageHeuristic,
  isSilenceText,
  getEngineDisplayName,
  transcribeWithAegisBot,
  transcribeWithGemini,
  transcribeWithOpenAI,
} from './sttEngines.js';

export { formatNetworkError, detectLanguageHeuristic };

let lastSttEvent = null;

/**
 * Returns real-time diagnostics on STT engine status, active provider, reasons, and errors.
 */
export function getSTTDiagnostics(groupConfig = {}, store = {}) {
  const isEnabled = Boolean(groupConfig?.stt_enabled);
  const sttEngine = groupConfig?.stt_engine || 'auto';
  const effectiveGemini = resolveEffectiveGeminiKey(
    store?.gemini_api_key || groupConfig?.ai?.api_key
  );
  const effectiveOpenAI = resolveEffectiveOpenAIKey(groupConfig?.ai?.openai_api_key);
  const hasGeminiKey = Boolean(effectiveGemini?.key);
  const hasOpenAIKey = Boolean(effectiveOpenAI?.key);
  const hasAegisBotUrl = Boolean(
    groupConfig?.stt_aegisbot_url || store?.aegisbot_url || process.env.AEGISBOT_URL
  );
  const hasAegisBotKey = Boolean(
    groupConfig?.stt_aegisbot_key || store?.aegisbot_api_key || process.env.AEGISBOT_API_KEY
  );
  const hasAnyKey = hasGeminiKey || hasOpenAIKey || hasAegisBotUrl;

  let activeEngine;
  let activeEngineName;
  let selectionReason;
  let status = isEnabled ? 'healthy' : 'disabled';

  if (!isEnabled) {
    activeEngine = 'disabled';
    activeEngineName = 'Disabled';
    selectionReason =
      'STT is toggled off in group settings. Incoming voice notes are not transcribed.';
    status = 'disabled';
  } else if (!hasAnyKey) {
    activeEngine = 'none';
    activeEngineName = 'No Engine Configured';
    selectionReason =
      'STT is enabled, but no Gemini/OpenAI API key or AegisBot Server URL was found (and no Google Generative AI integration in Home Assistant). Transcription will fail until configured.';
    status = 'no_key';
  } else {
    if (sttEngine === 'aegisbot') {
      activeEngine = 'aegisbot';
      activeEngineName = '🛡️ AegisBot Server (Local Whisper)';
      selectionReason = hasAegisBotUrl
        ? 'Manual Selection: Using self-hosted AegisBot Server for local Speech-to-Text.'
        : 'AegisBot Engine Selected: Warning — AegisBot Base URL is missing in settings.';
      if (!hasAegisBotUrl) status = 'no_key';
    } else if (sttEngine === 'gemini') {
      activeEngine = 'gemini';
      activeEngineName = 'Gemini 1.5 Multimodal Audio';
      selectionReason = hasGeminiKey
        ? `Manual Selection: Using Google Gemini 1.5 Multimodal Audio (${effectiveGemini?.sourceLabel || 'Configured API key'}).`
        : 'Gemini Engine Selected: Warning — Gemini API key is missing in settings and Home Assistant.';
      if (!hasGeminiKey) status = 'no_key';
    } else if (sttEngine === 'openai') {
      activeEngine = 'openai';
      activeEngineName = 'OpenAI Whisper API';
      selectionReason = hasOpenAIKey
        ? `Manual Selection: Using OpenAI Whisper API (${effectiveOpenAI?.sourceLabel || 'Configured API key'}).`
        : 'OpenAI Whisper Selected: Warning — OpenAI API key is missing in settings and Home Assistant.';
      if (!hasOpenAIKey) status = 'no_key';
    } else {
      // auto
      if (hasAegisBotUrl) {
        activeEngine = 'aegisbot';
        activeEngineName = '⚡ Auto: AegisBot Server';
        selectionReason =
          'Auto STT: AegisBot Server selected (Local Whisper active, zero cloud cost).';
      } else if (hasGeminiKey) {
        activeEngine = 'gemini';
        activeEngineName = '⚡ Auto: Gemini 1.5 Flash';
        selectionReason = `Auto STT: Gemini 1.5 Multimodal Audio selected (${effectiveGemini?.sourceLabel || 'Gemini API key active'}).`;
      } else if (hasOpenAIKey) {
        activeEngine = 'openai';
        activeEngineName = '⚡ Auto: OpenAI Whisper';
        selectionReason = `Auto STT: OpenAI Whisper selected (${effectiveOpenAI?.sourceLabel || 'OpenAI API key active'}).`;
      } else {
        activeEngine = 'none';
        activeEngineName = 'Auto STT (No Provider)';
        selectionReason =
          'Auto STT requires either AegisBot Server URL, Gemini, or OpenAI API key to process voice messages.';
        status = 'no_key';
      }
    }
  }

  return {
    is_enabled: isEnabled,
    configured_engine: sttEngine,
    active_engine: activeEngine,
    active_engine_name: activeEngineName,
    selection_reason: selectionReason,
    status,
    has_api_key: hasAnyKey,
    health: {
      aegisbot: {
        name: 'AegisBot Server',
        status: hasAegisBotUrl ? (hasAegisBotKey ? 'ready' : 'ready_no_key') : 'not_configured',
      },
      gemini: {
        name: 'Gemini 1.5 Multimodal Audio',
        status: hasGeminiKey ? 'ready' : 'no_key',
      },
      openai: {
        name: 'OpenAI Whisper API',
        status: hasOpenAIKey ? 'ready' : 'no_key',
      },
    },
    last_event: lastSttEvent,
    recent_errors: getRecentSttErrors(10),
  };
}

/**
 * Native Speech-to-Text (STT) Transcriber for WhatsApp Voice Notes / Audio Messages.
 * Downloads audio, transcribes natively using free multi-engine, quotes original message with i18n feedback.
 */
export async function handleWhatsAppVoiceSTT(session, groupId, rawMsg) {
  const msg = rawMsg.message;
  const audioMsg = msg?.audioMessage;
  if (!audioMsg) return false;

  // Skip outgoing/bridged audio messages sent by the bot/gateway
  if (rawMsg.key?.fromMe) {
    return false;
  }

  // Check configuration toggle (stt_enabled, default false) for all chats (groups & private chats alike)
  const config = groupId ? getGroupModerationConfig(groupId) : null;
  if (!config || !config.stt_enabled) {
    return false;
  }

  const isGroup = groupId && groupId.endsWith('@g.us');

  // Private 1:1 chat toggle: default off unless allow_private_chats is explicitly enabled
  if (!isGroup && !config.stt_allow_private_chats && !config.allow_private_chats) {
    logger.debug({ groupId }, 'STT skipped in private 1:1 chat (allow_private_chats is disabled)');
    return false;
  }

  // Verification guard: unverified users in groups with Captcha enabled cannot trigger Speech-to-Text
  if (isGroup && config.greetings?.captcha_enabled) {
    const rawParticipant = rawMsg.key?.participant || rawMsg.participant;
    const rawUserId = rawParticipant ? rawParticipant.split('@')[0].replace(/\D/g, '') : '';
    const { isUserVerified } = await import('./moderation/engine/captcha.js');
    const { isAdmin } = await import('../utils/security.js');
    const userIsAdmin = isAdmin(rawParticipant, session) || rawMsg.key?.fromMe;
    if (!userIsAdmin && (!rawUserId || !isUserVerified(groupId, rawUserId, session, rawMsg))) {
      logger.debug({ groupId, rawUserId }, 'STT skipped: sender is not verified by captcha');
      return false;
    }
  }

  try {
    const store = (await import('./moderation/store.js')).loadModerationStore();
    const effectiveGemini = resolveEffectiveGeminiKey(store.gemini_api_key || config.ai?.api_key);
    const effectiveOpenAI = resolveEffectiveOpenAIKey(config.ai?.openai_api_key);
    const geminiKey = effectiveGemini?.key || null;
    const openAiKey = effectiveOpenAI?.key || null;
    const aegisbotUrl = config.stt_aegisbot_url || store.aegisbot_url || process.env.AEGISBOT_URL;
    const hasAnyConfig = Boolean(geminiKey || openAiKey || aegisbotUrl);

    // If no STT engine or API key is configured at all, record diagnostic and exit silently without spamming user
    if (!hasAnyConfig) {
      const sttEngine = config.stt_engine || 'auto';
      const noKeyReason =
        'No STT engine or API key configured. Voice note transcription skipped silently.';
      recordSttError(sttEngine, noKeyReason, groupId);
      logger.debug({ groupId, sttEngine }, noKeyReason);
      return false;
    }

    // 1. Download media stream from WhatsApp (Baileys)
    const stream = await downloadMediaMessage(
      rawMsg,
      'buffer',
      {},
      {
        logger: session.logger || logger,
        reuploadRequest: session.sock?.updateMediaMessage,
      }
    );
    const freshConfig = getGroupModerationConfig(groupId) || {};
    const { t: translate } = await import('../locales/loader.js');
    const groupLang = freshConfig.language || 'en';
    const gt = (key, params = {}) => translate(groupLang, key, params);

    if (!stream || stream.length === 0) {
      const errText = `${gt('bot_replies.stt_error_header')}\n\n*Reason:* ${gt('bot_replies.stt_download_failed')}`;
      recordSttError(
        'whatsapp_media',
        'Failed to download voice note audio stream from WhatsApp servers',
        groupId
      );
      lastSttEvent = {
        timestamp: Date.now(),
        engine: 'whatsapp_media',
        engineName: 'WhatsApp Media Downloader',
        status: 'failed',
        error: 'Media download failed (empty stream)',
        group_id: groupId,
      };
      await reply(session, groupId, { text: errText }, rawMsg);
      return true;
    }

    // 2. Perform STT transcription using AegisBot Server, Gemini Multimodal Audio API, or OpenAI Whisper API
    const aegisbotKey =
      freshConfig.stt_aegisbot_key || store.aegisbot_api_key || process.env.AEGISBOT_API_KEY || '';

    let transcribedText = null;
    let detectedLang = null;
    let usedSubEngine = null;
    let failureReason = null;
    const sttEngine = freshConfig.stt_engine || 'auto';
    const errorsCaptured = [];
    let usedEngine = 'unknown';

    const explicitSttLang = freshConfig.stt_language || freshConfig.stt?.language || 'auto';

    // 1. Try AegisBot Server (Local Self-Hosted Faster-Whisper with universal auto-detection)
    if (sttEngine === 'aegisbot' || (sttEngine === 'auto' && aegisbotUrl)) {
      usedEngine = 'aegisbot';
      const result = await transcribeWithAegisBot({
        stream,
        aegisbotUrl,
        aegisbotKey,
        explicitSttLang,
        gt,
        groupId,
        errorsCaptured,
      });
      transcribedText = result.transcribedText;
      detectedLang = result.detectedLang;
      usedSubEngine = result.usedSubEngine;
    }

    // 2. Try Gemini 1.5 Multimodal Audio API (Multilingual prompt & auto-detection)
    if (!transcribedText && (sttEngine === 'gemini' || (sttEngine === 'auto' && geminiKey))) {
      usedEngine = 'gemini';
      const result = await transcribeWithGemini({
        stream,
        geminiKey,
        config: freshConfig,
        explicitSttLang,
        gt,
        groupId,
        errorsCaptured,
      });
      transcribedText = result.transcribedText;
      detectedLang = result.detectedLang;
      usedSubEngine = result.usedSubEngine;
    }

    // 3. Try OpenAI Whisper API (Multilingual auto-detection)
    if (!transcribedText && (sttEngine === 'openai' || (sttEngine === 'auto' && openAiKey))) {
      usedEngine = 'openai';
      const result = await transcribeWithOpenAI({
        stream,
        openAiKey,
        config: freshConfig,
        explicitSttLang,
        gt,
        groupId,
        errorsCaptured,
      });
      transcribedText = result.transcribedText;
      detectedLang = result.detectedLang;
      usedSubEngine = result.usedSubEngine;
    }

    if (transcribedText && isSilenceText(transcribedText)) {
      transcribedText = '';
    }

    if (transcribedText) {
      const resolvedEngineName = getEngineDisplayName(usedEngine, usedSubEngine);
      lastSttEvent = {
        timestamp: Date.now(),
        engine: usedEngine,
        engineName: resolvedEngineName,
        status: 'success',
        transcribed_snippet: transcribedText.slice(0, 60),
        group_id: groupId,
      };

      const langStr =
        detectedLang && detectedLang !== 'auto' && detectedLang !== '?'
          ? detectedLang.toUpperCase()
          : '';
      const header = gt('bot_replies.stt_header', {
        lang: langStr,
        engine: resolvedEngineName,
      }).replace(/\s+/g, ' ');
      const disclaimer = gt('bot_replies.stt_disclaimer');
      const replyText = `${header}\n${disclaimer}\n\n"${transcribedText}"`;

      await reply(session, groupId, { text: replyText }, rawMsg);
      return true;
    } else {
      // Check if engine ran normally without hard API/network errors (silence / quiet sounds / no words spoken)
      const isCleanNoSpeech =
        usedEngine &&
        (errorsCaptured.length === 0 ||
          errorsCaptured.every(
            (e) =>
              e.toLowerCase().includes('empty') ||
              e.toLowerCase().includes('leer') ||
              e.toLowerCase().includes('silent') ||
              e.toLowerCase().includes('no speech')
          ));

      lastSttEvent = {
        timestamp: Date.now(),
        engine: usedEngine,
        engineName: getEngineDisplayName(usedEngine, usedSubEngine),
        status: isCleanNoSpeech ? 'no_speech' : 'failed',
        error: isCleanNoSpeech ? 'No speech detected' : failureReason,
        group_id: groupId,
      };

      if (isCleanNoSpeech) {
        // Output clean, informative hint instead of error message
        const notice = gt('bot_replies.stt_no_speech_detected');
        await reply(session, groupId, { text: notice }, rawMsg);
        return true;
      }

      if (!failureReason) {
        failureReason =
          errorsCaptured.length > 0
            ? errorsCaptured.join('\n• ')
            : gt('bot_replies.stt_transcription_failed');
      }

      const header = gt('bot_replies.stt_error_header');
      const detailsHeader = gt('bot_replies.stt_error_details_header');
      const detail = failureReason || gt('bot_replies.stt_no_speech_recognized');
      const errText = `${header}\n\n${detailsHeader}\n• ${detail}`;

      await reply(session, groupId, { text: errText }, rawMsg);
      return true;
    }
  } catch (err) {
    logger.error({ error: err.message, groupId }, 'Error processing WhatsApp Voice STT');
    recordSttError('unhandled_exception', err.message, groupId);
    lastSttEvent = {
      timestamp: Date.now(),
      engine: 'exception',
      engineName: 'STT Handler Exception',
      status: 'failed',
      error: err.message,
      group_id: groupId,
    };
    const { t: translate } = await import('../locales/loader.js');
    const freshConfig = getGroupModerationConfig(groupId) || {};
    const groupLang = freshConfig.language || 'en';
    const header = translate(groupLang, 'bot_replies.stt_error_header');
    const errText = `${header}\n\n*Reason:* ${err.message || 'Processing failed'}`;
    try {
      await reply(session, groupId, { text: errText }, rawMsg);
    } catch (e) {}
    return true;
  }
}
