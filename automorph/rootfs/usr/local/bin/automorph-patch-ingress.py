#!/usr/bin/env python3
"""Idempotently inject HA Ingress path-rewriting shim into AutoMorph index.html."""

from __future__ import annotations

import os
from pathlib import Path

AUTOMORPH_ROOT = Path(os.getenv("AUTOMORPH_ROOT", "/opt/automorph"))
INDEX_HTML = AUTOMORPH_ROOT / "web" / "frontend" / "index.html"
MARKER = "<!-- HA_INGRESS_SHIM -->"

SHIM = """<!-- HA_INGRESS_SHIM -->
<script>
(function() {
  var meta = document.querySelector('meta[name="ingress-path"]');
  var prefix = meta ? (meta.getAttribute('content') || '').replace(/\\/+$/, '') : '';
  if (!prefix) return;
  function rewrite(url) {
    if (typeof url !== 'string') return url;
    if (url.startsWith(prefix + '/') || url === prefix) return url;
    if (url.startsWith('/api/') || url.startsWith('/repo/') || url.startsWith('/logo/') || url.startsWith('/report') || url.startsWith('/build_report.html') || url === '/favicon.ico') {
      return prefix + url;
    }
    return url;
  }
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function(input, init) {
      if (typeof input === 'string') {
        return origFetch.call(this, rewrite(input), init);
      }
      if (input && typeof input.url === 'string') {
        var next = rewrite(input.url);
        if (next !== input.url) {
          return origFetch.call(this, new Request(next, input), init);
        }
      }
      return origFetch.call(this, input, init);
    };
  }
  var OrigES = window.EventSource;
  if (OrigES) {
    window.EventSource = function(url, cfg) {
      return new OrigES(rewrite(url), cfg);
    };
    window.EventSource.prototype = OrigES.prototype;
  }
})();
</script>
"""


def main() -> int:
    if not INDEX_HTML.is_file():
        return 0
    content = INDEX_HTML.read_text(encoding="utf-8")
    if MARKER in content:
        return 0
    if "<head>" in content:
        content = content.replace("<head>", "<head>\n" + SHIM, 1)
    elif "</head>" in content:
        content = content.replace("</head>", SHIM + "\n</head>", 1)
    else:
        content = SHIM + content
    INDEX_HTML.write_text(content, encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
