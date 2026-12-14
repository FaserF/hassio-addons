/* Fixes wrapped terminal URLs and blank window.open() in HA Companion App WebViews */
(function () {
  'use strict';

  const URL_CONT_RE = /^[A-Za-z0-9\-._~:/?#\[\]@!$&'()*+,;=%]+$/;
  let lastOpenAt = 0;

  function cleanRow(str) {
    return (str || '')
      .replace(/^[\s│┃║|╭╮╯╰┌┐└┘├┤┬┴┼─━]+/, '')
      .replace(/[\s│┃║|╭╮╯╰┌┐└┘├┤┬┴┼─━]+$/, '');
  }

  function resolveWrappedUrl(candidate) {
    if (!candidate || typeof candidate !== 'string') return candidate;
    const trimmed = candidate.trim();
    const term = window.term;
    if (!term || !term.buffer || !term.buffer.active) return trimmed;

    const buf = term.buffer.active;
    const total = buf.length;
    const start = Math.max(0, total - 150);

    for (let r = start; r < total; r++) {
      const line = buf.getLine(r);
      if (!line) continue;
      const cleaned = cleanRow(line.translateToString(true));
      const m = cleaned.match(/https?:\/\/[^\s"'<>│┃║|]+/i);
      if (!m) continue;

      const first = m[0];
      const parts = [first];
      let endRow = r;
      if (cleaned.endsWith(first) && first.length >= 25) {
        for (let nr = r + 1; nr < Math.min(total, r + 15); nr++) {
          const nLine = buf.getLine(nr);
          if (!nLine) break;
          const nc = cleanRow(nLine.translateToString(true));
          if (nc && !/\s/.test(nc) && URL_CONT_RE.test(nc) && !/^https?:\/\//i.test(nc)) {
            parts.push(nc);
            endRow = nr;
            if (nc.length < 25) break;
          } else {
            break;
          }
        }
      }
      const full = parts.join('');
      if (full.startsWith(trimmed) || first === trimmed || full.includes(trimmed)) {
        return full;
      }
      r = endRow;
    }
    return trimmed;
  }

  const origOpen = window.open ? window.open.bind(window) : null;

  function openDirectly(url) {
    if (!url || typeof url !== 'string') return null;
    const now = Date.now();
    if (now - lastOpenAt < 400) return null;
    lastOpenAt = now;

    const fullUrl = resolveWrappedUrl(url);
    if (!/^https?:\/\//i.test(fullUrl)) return null;
    const a = document.createElement('a');
    a.href = fullUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 100);
    return null;
  }

  if (origOpen) {
    window.open = function (url) {
      if (url && typeof url === 'string') {
        return openDirectly(url);
      }
      const loc = {};
      Object.defineProperty(loc, 'href', {
        configurable: true,
        set(uri) {
          openDirectly(uri);
        },
        get() {
          return '';
        },
      });
      return { opener: null, location: loc };
    };
  }
})();
