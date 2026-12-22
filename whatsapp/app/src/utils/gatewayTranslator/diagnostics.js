import { cooldowns, getLastTranslationEvent, recentErrors } from './state.js';

/**
 * Returns real-time diagnostics on translation providers, health, active engine, and reasons.
 */
export function getTranslationDiagnostics(groupConfig = {}, store = {}) {
  const now = Date.now();
  const configuredProvider = groupConfig?.translation?.provider || 'auto';
  const hasAiKey = Boolean(
    store?.gemini_api_key ||
    groupConfig?.ai?.api_key ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY
  );

  const googleCooldown = cooldowns.get('google') || 0;
  const mymemoryCooldown = cooldowns.get('mymemory') || 0;

  const hasAegisUrl = Boolean(
    groupConfig?.stt_aegisbot_url || store?.aegisbot_url || process.env.AEGISBOT_URL
  );

  const health = {
    aegisbot: {
      name: 'AegisBot Server (Local)',
      status: hasAegisUrl ? 'healthy' : 'no_url',
    },
    google: {
      name: 'Google Translate',
      status: googleCooldown > now ? 'cooldown' : 'healthy',
      cooldown_remaining_sec: googleCooldown > now ? Math.ceil((googleCooldown - now) / 1000) : 0,
    },
    lingva: {
      name: 'Lingva Translate',
      status: 'healthy',
    },
    mymemory: {
      name: 'MyMemory',
      status: mymemoryCooldown > now ? 'cooldown' : 'healthy',
      cooldown_remaining_sec:
        mymemoryCooldown > now ? Math.ceil((mymemoryCooldown - now) / 1000) : 0,
    },
    ai: {
      name: 'Gemini / OpenAI AI Model',
      status: hasAiKey ? 'healthy' : 'no_key',
    },
  };

  let activeProvider;
  let activeProviderName;
  let selectionReason;

  const isTranslationEnabled = groupConfig?.translation?.enabled !== false;
  if (!isTranslationEnabled) {
    return {
      status: 'disabled',
      configured_provider: configuredProvider,
      active_provider: 'disabled',
      active_provider_name: 'Disabled',
      selection_reason: 'Translation Disabled: Translation feature is switched off for this group.',
      health,
      last_activity_sec_ago: null,
      recent_errors: [],
    };
  }

  const customPriority =
    groupConfig?.translation?.engine_priority || store?.translation_engine_priority;

  const providersToTry = [];
  if (Array.isArray(customPriority) && customPriority.length > 0) {
    for (const p of customPriority) {
      if (p && !providersToTry.includes(p)) {
        providersToTry.push(p);
      }
    }
  } else if (
    configuredProvider &&
    configuredProvider !== 'auto' &&
    configuredProvider !== 'custom'
  ) {
    providersToTry.push(configuredProvider);
  } else {
    if (hasAegisUrl) providersToTry.push('aegisbot');
    providersToTry.push('google', 'lingva', 'mymemory');
    if (hasAiKey) providersToTry.push('ai');
  }

  // Find first available provider according to configured priority chain
  activeProvider = 'google';
  activeProviderName = 'Google Translate';
  selectionReason = 'Auto-Failover: Primary engine is active and healthy.';

  for (const p of providersToTry) {
    if (p === 'aegisbot') {
      if (hasAegisUrl) {
        activeProvider = 'aegisbot';
        activeProviderName = 'AegisBot Server (Local)';
        selectionReason =
          configuredProvider === 'custom'
            ? 'Custom Priority: AegisBot Server is top priority and available.'
            : configuredProvider === 'aegisbot'
              ? 'Manual Selection: Explicitly set to AegisBot Server.'
              : 'Auto-Failover: Local AegisBot Server is active.';
        break;
      }
    } else if (p === 'google') {
      if (googleCooldown <= now) {
        activeProvider = 'google';
        activeProviderName = 'Google Translate';
        selectionReason =
          configuredProvider === 'custom'
            ? 'Custom Priority: Google Translate is active and healthy.'
            : 'Auto-Failover: Primary engine (Google Translate) is active and healthy.';
        break;
      }
    } else if (p === 'lingva') {
      activeProvider = 'lingva';
      activeProviderName = 'Lingva Translate';
      selectionReason =
        configuredProvider === 'custom'
          ? 'Custom Priority: Switched to Lingva Translate.'
          : `Auto-Failover: Higher-priority engines unavailable. Switched to Lingva Translate.`;
      break;
    } else if (p === 'mymemory') {
      if (mymemoryCooldown <= now) {
        activeProvider = 'mymemory';
        activeProviderName = 'MyMemory';
        selectionReason =
          configuredProvider === 'custom'
            ? 'Custom Priority: Switched to MyMemory.'
            : 'Auto-Failover: Higher-priority engines unavailable. Switched to MyMemory.';
        break;
      }
    } else if (p === 'ai') {
      if (hasAiKey) {
        activeProvider = 'ai';
        activeProviderName = 'Gemini / OpenAI AI Model';
        selectionReason = 'Custom Priority: Using multimodal AI model with verified API key.';
        break;
      }
    }
  }

  let status = 'healthy';
  if (configuredProvider === 'ai' && !hasAiKey) {
    status = 'error';
  } else if (googleCooldown > now && configuredProvider === 'google') {
    status = 'degraded';
  } else if (googleCooldown > now && activeProvider !== 'google') {
    status = 'degraded';
  }

  return {
    active_provider: activeProvider,
    active_provider_name: activeProviderName,
    configured_provider: configuredProvider,
    selection_reason: selectionReason,
    status,
    health,
    last_event: getLastTranslationEvent(),
    recent_errors: recentErrors.slice(0, 10),
  };
}
