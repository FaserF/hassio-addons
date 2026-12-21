import { logger } from '../logger.js';
import { resolveEffectiveOpenAIBaseUrl } from '../ha.js';

// STT Diagnostics & Error Tracking
const recentSttErrors = [];

export function recordSttError(engine, errorMsg, groupId = null) {
  const errEntry = {
    timestamp: Date.now(),
    engine: engine || 'unknown',
    error: String(errorMsg),
    group_id: groupId,
  };
  recentSttErrors.unshift(errEntry);
  if (recentSttErrors.length > 20) {
    recentSttErrors.pop();
  }
}

export function getRecentSttErrors(limit = 10) {
  return recentSttErrors.slice(0, limit);
}

export function formatNetworkError(e, gt) {
  const causeCode = e?.cause?.code || e?.code || '';
  const causeMsg = e?.cause?.message || e?.message || 'fetch failed';

  if (causeCode === 'ECONNREFUSED') {
    return gt('bot_replies.stt_err_conn_refused');
  }
  if (causeCode === 'ENOTFOUND' || causeCode === 'EAI_AGAIN') {
    return gt('bot_replies.stt_err_host_not_found');
  }
  if (
    causeCode === 'ETIMEDOUT' ||
    causeCode === 'UND_ERR_CONNECT_TIMEOUT' ||
    e?.name === 'AbortError'
  ) {
    return gt('bot_replies.stt_err_timeout');
  }
  if (causeCode === 'ECONNRESET') {
    return gt('bot_replies.stt_err_conn_reset');
  }
  if (
    causeCode?.includes?.('CERT_') ||
    causeCode?.includes?.('TLS_') ||
    causeCode?.includes?.('UNABLE_TO_VERIFY')
  ) {
    return gt('bot_replies.stt_err_ssl');
  }
  if (causeMsg === 'fetch failed' && !causeCode) {
    return gt('bot_replies.stt_err_host_unreachable');
  }
  return causeCode ? `${causeMsg} (${causeCode})` : causeMsg;
}

export function detectLanguageHeuristic(text) {
  if (!text) return '';
  const lower = text.toLowerCase();
  const deScore = (
    lower.match(
      /\b(der|die|das|und|ist|nicht|ich|wir|sie|haben|werden|auch|auf|mit|eine|einer|eines|dass|für|von|nach)\b/g
    ) || []
  ).length;
  const enScore = (
    lower.match(
      /\b(the|and|is|not|you|we|they|have|will|also|with|that|for|from|this|what|how|are|was)\b/g
    ) || []
  ).length;
  const esScore = (
    lower.match(/\b(el|la|los|las|por|para|con|que|esta|este|como|pero|muy)\b/g) || []
  ).length;
  const frScore = (
    lower.match(/\b(le|la|les|des|pour|dans|avec|que|est|sont|mais|nous|vous)\b/g) || []
  ).length;

  const max = Math.max(deScore, enScore, esScore, frScore);
  if (max < 1) return '';
  if (deScore === max) return 'DE';
  if (enScore === max) return 'EN';
  if (esScore === max) return 'ES';
  if (frScore === max) return 'FR';
  return '';
}

const SILENCE_PATTERNS = [
  /^\[blank_audio\]$/i,
  /^\[silence\]$/i,
  /^\[no_speech\]$/i,
  /^\[unintelligible\]$/i,
  /^\[music\]$/i,
  /^\(silence\)$/i,
  /^\(quiet\)$/i,
  /^no speech detected\.?$/i,
  /^empty audio\.?$/i,
  /^silence\.?$/i,
  /^thank you for watching\.?!*$/i,
];

export function isSilenceText(t) {
  return !t || SILENCE_PATTERNS.some((p) => p.test(t.trim()));
}

export function getEngineDisplayName(eng, subEng) {
  if (eng === 'aegisbot') {
    if (subEng === 'faster-whisper') return 'AegisBot Whisper';
    if (subEng === 'speech-recognition-google') return 'AegisBot Google STT';
    if (subEng === 'openai-whisper') return 'AegisBot Whisper';
    if (subEng === 'gemini-audio') return 'AegisBot Gemini';
    return 'AegisBot Server';
  }
  if (eng === 'gemini') return 'Gemini 1.5 Flash';
  if (eng === 'openai') return 'OpenAI Whisper';
  return eng || 'STT Engine';
}

export async function transcribeWithAegisBot({
  stream,
  aegisbotUrl,
  aegisbotKey,
  explicitSttLang,
  gt,
  groupId,
  errorsCaptured,
}) {
  let transcribedText = null;
  let detectedLang = null;
  let usedSubEngine = null;

  try {
    let targetBaseUrl = String(aegisbotUrl || 'http://localhost:8000').trim();
    while (targetBaseUrl.endsWith('/')) {
      targetBaseUrl = targetBaseUrl.slice(0, -1);
    }
    const endpoint = `${targetBaseUrl}/api/v1/ai/transcribe`;

    const formData = new Blob([stream], { type: 'audio/ogg' });
    const body = new FormData();
    body.append('file', formData, 'voice.ogg');
    if (explicitSttLang && explicitSttLang !== 'auto') {
      body.append('language', explicitSttLang);
    }

    const headers = {};
    if (aegisbotKey) {
      headers['Authorization'] = `Bearer ${aegisbotKey}`;
      headers['X-API-Key'] = aegisbotKey;
    }

    // Allow up to 10 minutes (600s) timeout for long audio messages (>10 min)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 600000);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.text) {
        transcribedText = data.text.trim();
        if (data.language) detectedLang = data.language;
        if (data.engine) usedSubEngine = data.engine;
      } else if (data.text) {
        transcribedText = data.text.trim();
        if (data.language) detectedLang = data.language;
        if (data.engine) usedSubEngine = data.engine;
      } else {
        // Build rich diagnostic message from structured AegisBot error response
        let errMsg = data.error || gt('bot_replies.stt_err_aegisbot_empty');
        if (data.details && typeof data.details === 'object') {
          const engineLines = Object.entries(data.details)
            .map(([eng, reason]) => `  • ${eng}: ${reason}`)
            .join('\n');
          errMsg = `${errMsg}\n\n*Engine diagnostics:*\n${engineLines}`;
        }
        if (data.recommendation) {
          errMsg += `\n\n*Recommendation:* ${data.recommendation}`;
        }
        if (data.status) {
          errMsg = `[${data.status}] ${errMsg}`;
        }
        errorsCaptured.push(errMsg);
        recordSttError('aegisbot', data.error || 'transcription_failed', groupId);
      }
    } else if (res.status === 401 || res.status === 403) {
      const errMsg = gt('bot_replies.stt_err_aegisbot_auth', { status: res.status });
      errorsCaptured.push(errMsg);
      recordSttError(
        'aegisbot',
        `Authentication failed / Invalid token (HTTP ${res.status})`,
        groupId
      );
    } else if (res.status === 404) {
      const errMsg = gt('bot_replies.stt_err_aegisbot_not_found');
      errorsCaptured.push(errMsg);
      recordSttError('aegisbot', 'Endpoint not found (HTTP 404)', groupId);
    } else if (res.status >= 500) {
      const errMsg = gt('bot_replies.stt_err_aegisbot_server_error', { status: res.status });
      errorsCaptured.push(errMsg);
      recordSttError('aegisbot', `Internal server error (HTTP ${res.status})`, groupId);
    } else {
      const errMsg = gt('bot_replies.stt_err_aegisbot_http_error', { status: res.status });
      errorsCaptured.push(errMsg);
      recordSttError('aegisbot', `HTTP error ${res.status}`, groupId);
    }
  } catch (e) {
    logger.debug({ error: e.message, cause: e.cause }, 'AegisBot STT network failure');
    const detailedError = formatNetworkError(e, gt);
    const errMsg = gt('bot_replies.stt_err_aegisbot_network', { error: detailedError });
    errorsCaptured.push(errMsg);
    recordSttError('aegisbot', detailedError, groupId);
  }

  return { transcribedText, detectedLang, usedSubEngine };
}

export async function transcribeWithGemini({
  stream,
  geminiKey,
  config,
  explicitSttLang,
  gt,
  groupId,
  errorsCaptured,
}) {
  let transcribedText = null;
  let detectedLang = null;
  let usedSubEngine = null;

  try {
    const gKey = geminiKey;
    const base64Audio = stream.toString('base64');
    const promptText = gt('bot_replies.stt_prompt_text');
    const geminiModel = config.ai?.model || 'gemini-1.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${gKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptText },
                {
                  inline_data: {
                    mime_type: 'audio/ogg',
                    data: base64Audio,
                  },
                },
              ],
            },
          ],
        }),
      }
    );
    if (res.ok) {
      const data = await res.json();
      transcribedText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (transcribedText) {
        usedSubEngine = geminiModel;
        if (explicitSttLang && explicitSttLang !== 'auto') {
          detectedLang = explicitSttLang;
        } else {
          detectedLang = detectLanguageHeuristic(transcribedText);
        }
      } else {
        const errMsg = gt('bot_replies.stt_err_gemini_empty');
        errorsCaptured.push(errMsg);
        recordSttError('gemini', errMsg, groupId);
      }
    } else if (res.status === 429) {
      const errMsg = gt('bot_replies.stt_err_gemini_rate_limit');
      errorsCaptured.push(errMsg);
      recordSttError('gemini', 'Rate limit exceeded (HTTP 429)', groupId);
    } else if (res.status === 401 || res.status === 403) {
      const errMsg = gt('bot_replies.stt_err_gemini_auth');
      errorsCaptured.push(errMsg);
      recordSttError('gemini', `Authentication error (HTTP ${res.status})`, groupId);
    } else {
      const errMsg = gt('bot_replies.stt_err_gemini_http_error', { status: res.status });
      errorsCaptured.push(errMsg);
      recordSttError('gemini', `HTTP error ${res.status}`, groupId);
    }
  } catch (e) {
    logger.debug({ error: e.message, cause: e.cause }, 'Gemini STT network failure');
    const detailedError = formatNetworkError(e, gt);
    const errMsg = gt('bot_replies.stt_err_gemini_network', { error: detailedError });
    errorsCaptured.push(errMsg);
    recordSttError('gemini', detailedError, groupId);
  }

  return { transcribedText, detectedLang, usedSubEngine };
}

export async function transcribeWithOpenAI({
  stream,
  openAiKey,
  config,
  explicitSttLang,
  gt,
  groupId,
  errorsCaptured,
}) {
  let transcribedText = null;
  let detectedLang = null;
  let usedSubEngine = null;

  try {
    const oaKey = openAiKey;
    const openAiBaseUrl = resolveEffectiveOpenAIBaseUrl(config?.ai?.openai_base_url);
    const formData = new Blob([stream], { type: 'audio/ogg' });
    const body = new FormData();
    body.append('file', formData, 'audio.ogg');
    body.append('model', 'whisper-1');
    body.append('response_format', 'verbose_json');
    if (explicitSttLang && explicitSttLang !== 'auto') {
      body.append('language', explicitSttLang);
    }

    const res = await fetch(`${openAiBaseUrl}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${oaKey}` },
      body,
    });
    if (res.ok) {
      const data = await res.json();
      transcribedText = data.text?.trim();
      if (transcribedText) {
        usedSubEngine = 'whisper-1';
        if (data.language) detectedLang = data.language;
      } else {
        const errMsg = gt('bot_replies.stt_err_whisper_empty');
        errorsCaptured.push(errMsg);
        recordSttError('openai', errMsg, groupId);
      }
    } else if (res.status === 429) {
      const errMsg = gt('bot_replies.stt_err_whisper_rate_limit');
      errorsCaptured.push(errMsg);
      recordSttError('openai', 'Rate limit exceeded (HTTP 429)', groupId);
    } else if (res.status === 401) {
      const errMsg = gt('bot_replies.stt_err_whisper_auth');
      errorsCaptured.push(errMsg);
      recordSttError('openai', 'Invalid API key (HTTP 401)', groupId);
    } else {
      const errMsg = gt('bot_replies.stt_err_whisper_http_error', { status: res.status });
      errorsCaptured.push(errMsg);
      recordSttError('openai', `HTTP error ${res.status}`, groupId);
    }
  } catch (e) {
    logger.debug({ error: e.message, cause: e.cause }, 'Whisper STT network failure');
    const detailedError = formatNetworkError(e, gt);
    const errMsg = gt('bot_replies.stt_err_whisper_network', { error: detailedError });
    errorsCaptured.push(errMsg);
    recordSttError('openai', detailedError, groupId);
  }

  return { transcribedText, detectedLang, usedSubEngine };
}
