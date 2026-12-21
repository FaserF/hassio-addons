import { logger } from '../../logger.js';
import { cooldowns, recordError, setLastTranslationEvent } from './state.js';

export async function tryAegisBotProvider(
  cleanText,
  targetLang,
  groupConfig,
  store,
  saveCache,
  attemptedReasons
) {
  const aegisUrl =
    groupConfig?.stt_aegisbot_url || store?.aegisbot_url || process.env.AEGISBOT_URL;
  const aegisKey =
    groupConfig?.stt_aegisbot_key || store?.aegisbot_api_key || process.env.AEGISBOT_API_KEY;

  if (!aegisUrl) {
    attemptedReasons.push('AegisBot Server: No Server URL configured');
    return null;
  }

  let cleanUrl = '';
  try {
    cleanUrl = String(aegisUrl).trim();
    while (cleanUrl.endsWith('/')) {
      cleanUrl = cleanUrl.slice(0, -1);
    }
    const headers = {
      'Content-Type': 'application/json',
      'User-Agent': 'AegisBot-WhatsApp-Gateway/1.0',
    };
    if (aegisKey) {
      const cleanKey = String(aegisKey).trim();
      headers['Authorization'] = `Bearer ${cleanKey}`;
      headers['X-API-Key'] = cleanKey;
    }

    const res = await fetch(`${cleanUrl}/api/v1/ai/translate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text: cleanText,
        target_lang: targetLang,
        source_lang: 'auto',
        provider: 'auto',
      }),
      signal: AbortSignal.timeout(7000),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.translation) {
        const translated = data.translation.trim();
        const detected = data.source_lang || '?';
        saveCache(translated, detected, 'aegisbot', 'AegisBot Server');
        setLastTranslationEvent({
          timestamp: Date.now(),
          provider: 'aegisbot',
          providerName: 'AegisBot Server (Local)',
          status: 'success',
          sourceLang: detected,
          targetLang,
          reason: 'Translated via AegisBot Server',
        });
        return {
          translation: translated,
          sourceLang: detected,
          detectedSource: detected,
          provider: 'aegisbot',
          providerName: 'AegisBot Server',
          reason: null,
        };
      } else {
        const errMsg = data?.error || 'Empty translation returned from AegisBot';
        recordError('aegisbot', errMsg, targetLang);
        attemptedReasons.push(`AegisBot Server: ${errMsg}`);
      }
    } else {
      recordError('aegisbot', `HTTP ${res.status}: ${res.statusText}`, targetLang);
      attemptedReasons.push(`AegisBot Server: HTTP ${res.status}`);
    }
  } catch (err) {
    logger.warn(
      { error: err.message, cleanUrl },
      'AegisBot translation request failed, trying next fallback'
    );
    recordError('aegisbot', `Network error: ${err.message}`, targetLang);
    attemptedReasons.push(`AegisBot Server: Error (${err.message})`);
  }
  return null;
}

export async function tryGoogleProvider(
  cleanText,
  targetLang,
  now,
  saveCache,
  attemptedReasons
) {
  const cd = cooldowns.get('google') || 0;
  if (cd > now) {
    attemptedReasons.push(
      `Google Translate: in cooldown (${Math.ceil((cd - now) / 1000)}s left)`
    );
    return null;
  }

  const googleEndpoints = [
    `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${encodeURIComponent(targetLang)}&q=${encodeURIComponent(cleanText)}`,
    `https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(cleanText)}`,
    `https://translate.google.com/translate_a/single?client=at&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(cleanText)}`,
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(cleanText)}`,
  ];

  let googleSuccess = false;
  let hit429 = false;

  for (const url of googleEndpoints) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
          Accept: '*/*',
        },
        signal: AbortSignal.timeout(5000),
      });

      if (res.status === 429) {
        hit429 = true;
        continue;
      }

      if (res.ok) {
        const data = await res.json();
        let translated = '';
        let detected = '?';

        if (Array.isArray(data) && typeof data[0] === 'string') {
          // Format: ["Translated text", "de"]
          translated = data[0].trim();
          detected = data[1] || '?';
        } else if (Array.isArray(data) && Array.isArray(data[0])) {
          if (Array.isArray(data[0][0]) && typeof data[0][0][0] === 'string') {
            // Format: [[["Translated text", "source", ...]], ...]
            translated = data[0]
              .map((item) => (Array.isArray(item) ? item[0] : ''))
              .join('')
              .trim();
            detected = data[2] || '?';
          } else if (typeof data[0][0] === 'string') {
            // Format: [["Translated text", "de"]]
            translated = data[0][0].trim();
            detected = data[0][1] || data[2] || '?';
          }
        }

        if (translated) {
          saveCache(translated, detected, 'google', 'Google Translate');
          setLastTranslationEvent({
            timestamp: Date.now(),
            provider: 'google',
            providerName: 'Google Translate',
            status: 'success',
            sourceLang: detected,
            targetLang,
            reason: 'Translated via Google Translate API',
          });
          googleSuccess = true;
          return {
            translation: translated,
            sourceLang: detected,
            detectedSource: detected,
            provider: 'google',
            providerName: 'Google Translate',
            reason: null,
          };
        }
      }
    } catch (err) {
      logger.debug(
        { err: err.message, url },
        'Google Translate endpoint failed, trying alternate endpoint'
      );
    }
  }

  if (!googleSuccess) {
    if (hit429) {
      cooldowns.set('google', Date.now() + 5 * 60 * 1000);
      logger.warn('All Google Translate endpoints rate limited, initiating 5 min cooldown');
      recordError('google', 'Rate limit (429) reached - 5 min cooldown active', targetLang);
      attemptedReasons.push('Google Translate: Rate limited (429)');
    } else {
      recordError(
        'google',
        'All Google Translate endpoints unreachable or returned invalid response',
        targetLang
      );
      attemptedReasons.push('Google Translate: All endpoints failed');
    }
  }
  return null;
}

export async function tryLingvaProvider(cleanText, targetLang, saveCache, attemptedReasons) {
  const instances = [
    'https://lingva.ml',
    'https://translate.plausibility.cloud',
    'https://lingva.lunar.icu',
  ];
  let lingvaSuccess = false;
  for (const instance of instances) {
    try {
      const url = `${instance}/api/v1/auto/${encodeURIComponent(targetLang)}/${encodeURIComponent(cleanText)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        if (data?.translation && data.translation.trim()) {
          const translated = data.translation.trim();
          const detected = data.info?.detectedSource || '?';
          saveCache(translated, detected, 'lingva', 'Lingva');
          setLastTranslationEvent({
            timestamp: Date.now(),
            provider: 'lingva',
            providerName: 'Lingva Translate',
            status: 'success',
            sourceLang: detected,
            targetLang,
            reason: `Translated via Lingva instance (${instance})`,
          });
          lingvaSuccess = true;
          return {
            translation: translated,
            sourceLang: detected,
            detectedSource: detected,
            provider: 'lingva',
            providerName: 'Lingva',
            reason: null,
          };
        }
      }
    } catch (err) {
      logger.debug(
        { instance, err: err.message },
        'Lingva Translate instance failed, trying next instance'
      );
    }
  }
  if (!lingvaSuccess) {
    recordError('lingva', 'All public Lingva instances unreachable or timed out', targetLang);
    attemptedReasons.push('Lingva Translate: All public instances unreachable');
  }
  return null;
}

export async function tryMyMemoryProvider(
  cleanText,
  targetLang,
  now,
  saveCache,
  attemptedReasons
) {
  const cd = cooldowns.get('mymemory') || 0;
  if (cd > now) {
    attemptedReasons.push(`MyMemory: in cooldown (${Math.ceil((cd - now) / 1000)}s left)`);
    return null;
  }
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=autodetect|${encodeURIComponent(targetLang)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.status === 429) {
      cooldowns.set('mymemory', Date.now() + 5 * 60 * 1000);
      logger.warn('MyMemory rate limit (429) reached, initiating 5 min cooldown');
      recordError('mymemory', 'Rate limit (429) reached - 5 min cooldown active', targetLang);
      attemptedReasons.push('MyMemory: Rate limited (429)');
      return null;
    }
    if (res.ok) {
      const data = await res.json();
      if (data?.responseData?.translatedText) {
        const translated = data.responseData.translatedText.trim();
        if (
          translated &&
          !translated.toUpperCase().includes('MYMEMORY WARNING') &&
          !translated.toUpperCase().includes('QUERY LENGTH LIMIT EXCEEDED')
        ) {
          const detected =
            data.responseData?.detectedLanguage ||
            data.matches?.[0]?.source ||
            data.matches?.[0]?.['source-language'] ||
            '?';
          saveCache(translated, detected, 'mymemory', 'MyMemory');
          setLastTranslationEvent({
            timestamp: Date.now(),
            provider: 'mymemory',
            providerName: 'MyMemory Translate',
            status: 'success',
            sourceLang: detected,
            targetLang,
            reason: 'Translated via MyMemory free API',
          });
          return {
            translation: translated,
            sourceLang: detected,
            detectedSource: detected,
            provider: 'mymemory',
            providerName: 'MyMemory',
            reason: null,
          };
        }
      }
      recordError('mymemory', 'MyMemory quota exceeded or invalid response', targetLang);
      attemptedReasons.push('MyMemory: Quota limit or invalid response');
    } else {
      recordError('mymemory', `HTTP ${res.status}: ${res.statusText}`, targetLang);
      attemptedReasons.push(`MyMemory: HTTP ${res.status}`);
    }
  } catch (err) {
    logger.debug({ err: err.message }, 'MyMemory translation failed');
    recordError('mymemory', `Network error: ${err.message}`, targetLang);
    attemptedReasons.push(`MyMemory: Network/Timeout (${err.message})`);
  }
  return null;
}
