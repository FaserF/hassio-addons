import { logger } from '../../logger.js';
import { resolveEffectiveOpenAIBaseUrl } from '../../ha.js';
import { recordError, setLastTranslationEvent } from './state.js';

export async function tryAiProvider(cleanText, targetLang, store, saveCache, attemptedReasons) {
  try {
    const apiKey =
      store?.gemini_api_key || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
    if (apiKey) {
      const prompt = `Translate the following text into target language code "${targetLang}". Respond ONLY with valid JSON in this exact structure: {"translation": "...", "sourceLang": "..."} (where sourceLang is the 2-letter ISO code of the input text, e.g. "de", "en", "es").\nText: "${cleanText}"`;
      const isOpenAi = Boolean(process.env.OPENAI_API_KEY && !store?.gemini_api_key);
      if (isOpenAi) {
        const oaKey = process.env.OPENAI_API_KEY || apiKey;
        const openAiBaseUrl = resolveEffectiveOpenAIBaseUrl();
        const res = await fetch(`${openAiBaseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${oaKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            max_tokens: 500,
          }),
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data.choices?.[0]?.message?.content?.trim();
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.translation) {
              const translated = parsed.translation.trim();
              const detected = parsed.sourceLang || '?';
              saveCache(translated, detected, 'openai', 'OpenAI (GPT-4o-mini)');
              setLastTranslationEvent({
                timestamp: Date.now(),
                provider: 'openai',
                providerName: 'OpenAI AI Model',
                status: 'success',
                sourceLang: detected,
                targetLang,
                reason: 'Translated via OpenAI GPT model',
              });
              return {
                translation: translated,
                sourceLang: detected,
                detectedSource: detected,
                provider: 'openai',
                providerName: 'OpenAI (GPT-4o-mini)',
                reason: null,
              };
            }
          }
        }
      } else {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            signal: AbortSignal.timeout(6000),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (raw) {
            const cleanJson = raw.replace(/```json\n?|\n?```/g, '').trim();
            let parsed;
            try {
              parsed = JSON.parse(cleanJson);
            } catch {
              parsed = { translation: raw };
            }
            if (parsed.translation) {
              const translated = parsed.translation.trim();
              const detected = parsed.sourceLang || '?';
              saveCache(translated, detected, 'gemini', 'Gemini 1.5 Flash');
              setLastTranslationEvent({
                timestamp: Date.now(),
                provider: 'gemini',
                providerName: 'Gemini AI Model',
                status: 'success',
                sourceLang: detected,
                targetLang,
                reason: 'Translated via Google Gemini model',
              });
              return {
                translation: translated,
                sourceLang: detected,
                detectedSource: detected,
                provider: 'gemini',
                providerName: 'Gemini 1.5 Flash',
                reason: null,
              };
            }
          }
        }
      }
    }
  } catch (err) {
    logger.debug({ err: err.message }, 'AI translation failed');
    recordError('ai', `AI Error: ${err.message}`, targetLang);
    attemptedReasons.push(`AI: Error (${err.message})`);
  }
  return null;
}
