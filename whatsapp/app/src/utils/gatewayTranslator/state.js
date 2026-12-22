export const cache = new Map();
export const cooldowns = new Map();

// Diagnostics & Error Tracking
export const recentErrors = [];
let lastTranslationEvent = null;

export function getLastTranslationEvent() {
  return lastTranslationEvent;
}

export function setLastTranslationEvent(event) {
  lastTranslationEvent = event;
}

export function recordError(provider, errorMsg, targetLang = null) {
  const errEntry = {
    timestamp: Date.now(),
    provider: provider || 'unknown',
    error: String(errorMsg),
    target_lang: targetLang,
  };
  recentErrors.unshift(errEntry);
  if (recentErrors.length > 20) {
    recentErrors.pop();
  }
}
