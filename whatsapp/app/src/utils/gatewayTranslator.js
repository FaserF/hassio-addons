import { loadModerationStore } from '../whatsapp/moderation/store.js';
import { cache, setLastTranslationEvent } from './gatewayTranslator/state.js';
import {
  tryAegisBotProvider,
  tryGoogleProvider,
  tryLingvaProvider,
  tryMyMemoryProvider,
} from './gatewayTranslator/providers.js';
import { tryAiProvider } from './gatewayTranslator/aiProvider.js';

export { getTranslationDiagnostics } from './gatewayTranslator/diagnostics.js';
export {
  isTranslationHeaderText,
  stripTranslationHeaders,
} from './gatewayTranslator/helpers.js';

/**
 * WhatsApp Gateway Multi-Provider Translation Helper (Node.js)
 * Failover chain: Google Translate -> Lingva -> MyMemory -> Gemini / OpenAI AI
 * Features: Rate-limit (429) cooldowns (5 min), 5s AbortSignal timeout, 1000 char truncation, in-memory caching.
 */
export async function translateTextGatewayWithReason(
  text,
  targetLang = 'en',
  preferredProvider = 'auto',
  groupConfig = null
) {
  if (!text || !text.trim()) {
    return { translation: null, reason: 'Empty or blank text provided for translation.' };
  }

  const cleanText = text.trim().slice(0, 1000);
  const cacheKey = `${preferredProvider}:${targetLang}:${cleanText}`;

  if (cache.has(cacheKey)) {
    const cached = cache.get(cacheKey);
    const cachedTrans = typeof cached === 'object' ? cached.translation : cached;
    const cachedSrc = typeof cached === 'object' ? cached.sourceLang : null;
    const cachedProv =
      typeof cached === 'object'
        ? cached.provider
        : preferredProvider === 'auto'
          ? 'cache'
          : preferredProvider;
    const cachedProvName = typeof cached === 'object' ? cached.providerName : 'Cache';
    setLastTranslationEvent({
      timestamp: Date.now(),
      provider: cachedProv,
      providerName: cachedProvName,
      status: 'success',
      sourceLang: cachedSrc,
      targetLang,
      reason: 'Served from in-memory cache',
    });
    return {
      translation: cachedTrans,
      sourceLang: cachedSrc,
      detectedSource: cachedSrc,
      provider: cachedProv,
      providerName: cachedProvName,
      reason: null,
    };
  }

  const now = Date.now();
  const saveCache = (res, detected, provider = 'unknown', providerName = 'Unknown') => {
    if (cache.size > 500) cache.clear();
    cache.set(cacheKey, { translation: res, sourceLang: detected, provider, providerName });
  };

  const store = loadModerationStore ? loadModerationStore() : {};
  const hasAiKey = Boolean(
    store?.gemini_api_key || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY
  );
  const hasAegisBot = Boolean(
    store?.aegisbot_url || process.env.AEGISBOT_URL || groupConfig?.stt_aegisbot_url
  );

  const customPriority =
    groupConfig?.translation?.engine_priority || store?.translation_engine_priority;

  const providersToTry = [];
  if (Array.isArray(customPriority) && customPriority.length > 0) {
    for (const p of customPriority) {
      if (p && !providersToTry.includes(p)) {
        providersToTry.push(p);
      }
    }
  } else if (preferredProvider && preferredProvider !== 'auto' && preferredProvider !== 'custom') {
    providersToTry.push(preferredProvider);
  } else {
    // Default smart failover chain: AegisBot (if configured) -> Google -> Lingva -> MyMemory -> AI
    if (hasAegisBot) {
      providersToTry.push('aegisbot');
    }
    providersToTry.push('google', 'lingva', 'mymemory');
    if (hasAiKey) {
      providersToTry.push('ai');
    }
  }

  const attemptedReasons = [];

  for (const provider of providersToTry) {
    let result = null;
    if (provider === 'aegisbot') {
      result = await tryAegisBotProvider(
        cleanText,
        targetLang,
        groupConfig,
        store,
        saveCache,
        attemptedReasons
      );
    } else if (provider === 'google') {
      result = await tryGoogleProvider(cleanText, targetLang, now, saveCache, attemptedReasons);
    } else if (provider === 'lingva') {
      result = await tryLingvaProvider(cleanText, targetLang, saveCache, attemptedReasons);
    } else if (provider === 'mymemory') {
      result = await tryMyMemoryProvider(cleanText, targetLang, now, saveCache, attemptedReasons);
    } else if (provider === 'ai') {
      result = await tryAiProvider(cleanText, targetLang, store, saveCache, attemptedReasons);
    }
    if (result) return result;
  }

  const failReason =
    'All translation providers (Google, Lingva, MyMemory, AI) failed or are currently rate-limited. Solution: Wait for cooldowns to expire or configure GEMINI_API_KEY in settings.';

  setLastTranslationEvent({
    timestamp: Date.now(),
    provider: 'none',
    providerName: 'None (All providers failed)',
    status: 'failed',
    sourceLang: null,
    targetLang,
    reason: failReason,
    attempted: attemptedReasons,
  });

  return {
    translation: null,
    reason: failReason,
  };
}

export async function translateTextGateway(text, targetLang = 'en', groupConfig = null) {
  const { translation } = await translateTextGatewayWithReason(
    text,
    targetLang,
    'auto',
    groupConfig
  );
  return translation;
}

// Backward compatibility alias
export const translateTextFreeWithReason = translateTextGatewayWithReason;
export const translateTextFree = translateTextGateway;
