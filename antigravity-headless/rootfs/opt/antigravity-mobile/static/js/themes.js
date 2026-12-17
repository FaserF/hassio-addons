/* ==========================================================================
   Antigravity Mobile — Theme Registry, Light/Dark Sync & HA Ingress Safe-Area
   ========================================================================== */

(() => {
  'use strict';

  const colorSchemeMQ = window.matchMedia('(prefers-color-scheme: dark)');

  const UI_THEMES = [
    {
      id: 'default',
      label: 'Default',
      desc: 'Classic Home Assistant palette, system fonts, and emoji accents.',
      emoji: true,
      themeColor: { dark: '#111318', light: '#ffffff' },
    },
    {
      id: 'minimal',
      label: 'Minimal',
      desc: 'Warm neutral palette, amber accent, IBM Plex fonts, and clean text labels.',
      emoji: false,
      themeColor: { dark: '#111110', light: '#f6f5f1' },
    },
  ];

  const BG_ACTIVITY_ICONS = {
    timer: { emoji: '⏱️', text: 'timer' },
    subagent: { emoji: '🤖', text: 'agent' },
    task: { emoji: '⚙️', text: 'task' },
  };

  // ------------------------------------------------------------------------
  // Safe-Area Handling inside Home Assistant Ingress Iframe
  // ------------------------------------------------------------------------

  function isEmbeddedIframe() {
    try {
      return window.self !== window.top;
    } catch (_) {
      return true;
    }
  }

  function syncIframeSafeArea() {
    const rootStyle = document.documentElement.style;
    if (!isEmbeddedIframe()) {
      rootStyle.removeProperty('--safe-top-offset');
      rootStyle.removeProperty('--safe-bottom-offset');
      rootStyle.removeProperty('--safe-top');
      rootStyle.removeProperty('--safe-bottom');
      return;
    }

    try {
      const frame = window.frameElement;
      if (frame && typeof frame.getBoundingClientRect === 'function') {
        const rect = frame.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const topOffset = Math.max(0, Math.round(rect.top));
          rootStyle.setProperty('--safe-top-offset', `${topOffset}px`);
          rootStyle.removeProperty('--safe-top');

          const topHeight = window.top && window.top.innerHeight;
          if (typeof topHeight === 'number' && topHeight > 0) {
            const bottomOffset = Math.max(0, Math.round(topHeight - rect.bottom));
            rootStyle.setProperty('--safe-bottom-offset', `${bottomOffset}px`);
            rootStyle.removeProperty('--safe-bottom');
          }
          return;
        }
      }
    } catch (_) {
      // Cross-origin embed: fall back to suppressing redundant top safe-area inset.
    }

    rootStyle.setProperty('--safe-top', '0px');
  }

  function syncFaserfThemeParam() {
    try {
      const q = new URLSearchParams(window.location.search).get('theme');
      if (q === 'glass' || q === 'oled' || q === 'minimal') {
        document.documentElement.setAttribute('data-faserf-theme', q);
      }
      window.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'faserf-theme' && typeof ev.data.theme === 'string') {
          document.documentElement.setAttribute('data-faserf-theme', ev.data.theme);
        }
      });
    } catch (_) {
      // Ignore cross-origin URL search errors
    }
  }
  syncFaserfThemeParam();

  function initSafeArea() {
    syncIframeSafeArea();
    window.addEventListener('resize', syncIframeSafeArea);
    window.addEventListener('orientationchange', syncIframeSafeArea);
    window.addEventListener('load', syncIframeSafeArea);
    try {
      if (window.frameElement && typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(syncIframeSafeArea);
        ro.observe(window.frameElement);
      }
    } catch (_) {}
  }

  // ------------------------------------------------------------------------
  // Light/Dark Appearance + UI Theme Registry
  // ------------------------------------------------------------------------

  function getThemePreference() {
    try {
      const saved = localStorage.getItem('agy_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return 'system';
  }

  function getUiThemeId() {
    try {
      const saved = localStorage.getItem('agy_ui_theme');
      if (UI_THEMES.some((t) => t.id === saved)) return saved;
    } catch (_) {}
    return UI_THEMES[0].id;
  }

  function activeUiTheme() {
    const id = getUiThemeId();
    return UI_THEMES.find((t) => t.id === id) || UI_THEMES[0];
  }

  function uiLabel(emojiPrefix, text) {
    return activeUiTheme().emoji ? `${emojiPrefix} ${text}` : text;
  }

  function applyTheme() {
    const pref = getThemePreference();
    const theme = pref === 'system' ? (colorSchemeMQ.matches ? 'dark' : 'light') : pref;
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const palette = activeUiTheme().themeColor || UI_THEMES[0].themeColor;
      meta.setAttribute('content', palette[theme] || palette.dark);
    }
  }

  function applyUiTheme() {
    const uiTheme = activeUiTheme();
    document.documentElement.setAttribute('data-ui-theme', uiTheme.id);
    document.documentElement.setAttribute('data-ui-emoji', uiTheme.emoji ? 'true' : 'false');
    applyTheme();
  }

  function setThemePreference(pref) {
    try {
      if (pref === 'system') localStorage.removeItem('agy_theme');
      else if (pref === 'light' || pref === 'dark') localStorage.setItem('agy_theme', pref);
    } catch (_) {}
    applyTheme();
  }

  function setUiTheme(id, onAfterChange) {
    const target = UI_THEMES.find((t) => t.id === id) || UI_THEMES[0];
    try {
      if (target.id === UI_THEMES[0].id) localStorage.removeItem('agy_ui_theme');
      else localStorage.setItem('agy_ui_theme', target.id);
    } catch (_) {}
    applyUiTheme();
    if (typeof onAfterChange === 'function') onAfterChange(target);
  }

  function initTheme() {
    applyUiTheme();
    const onChange = () => {
      if (getThemePreference() === 'system') applyTheme();
    };
    if (colorSchemeMQ.addEventListener) colorSchemeMQ.addEventListener('change', onChange);
    else if (colorSchemeMQ.addListener) colorSchemeMQ.addListener(onChange);
  }

  window.AgThemes = {
    UI_THEMES,
    BG_ACTIVITY_ICONS,
    initSafeArea,
    syncIframeSafeArea,
    getThemePreference,
    setThemePreference,
    getUiThemeId,
    activeUiTheme,
    uiLabel,
    applyTheme,
    applyUiTheme,
    setUiTheme,
    initTheme,
  };
})();
