(() => {
  const btnOpen = document.getElementById('btn-top-usage');
  const modal = document.getElementById('usage-modal');
  const btnClose = document.getElementById('btn-close-usage');
  const btnRefresh = document.getElementById('btn-refresh-usage');
  const bodyEl = document.getElementById('usage-modal-body');
  if (!btnOpen || !modal || !bodyEl) return;

  function fmtNum(v, suffix = '') {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '—';
    return `${Number(v).toLocaleString()}${suffix}`;
  }

  function renderRows(items, emptyText) {
    if (!Array.isArray(items) || items.length === 0) {
      return `<tr><td colspan="3" style="opacity:.65">${emptyText}</td></tr>`;
    }
    return items
      .map((it) => {
        const name = it.name || it.model || it.project || it.id || 'unknown';
        const tokens = fmtNum(it.totalTokens ?? it.tokens ?? 0);
        const cost = it.costUsd != null ? `$${Number(it.costUsd).toFixed(4)}` : '—';
        return `<tr><td>${String(name)}</td><td>${tokens}</td><td>${cost}</td></tr>`;
      })
      .join('');
  }

  function fmtBytes(b) {
    const n = Number(b || 0);
    if (n <= 0) return '0 B';
    if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${n} B`;
  }

  function fmtTtl(sec) {
    if (sec === null || sec === undefined || Number.isNaN(Number(sec))) return '—';
    const s = Math.max(0, Math.floor(Number(sec)));
    if (s === 0) return 'expired';
    const m = Math.floor(s / 60);
    const rem = s % 60;
    if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
  }

  function escHtml(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderCacheChart(steps) {
    if (!Array.isArray(steps) || steps.length === 0) {
      return '<div class="cache-empty">No token trend steps recorded yet.</div>';
    }
    const maxTok = Math.max(
      1,
      ...steps.map((s) => Number(s.cached_tokens || 0) + Number(s.fresh_tokens || 0))
    );
    const w = 520;
    const h = 110;
    const gap = 3;
    const bw = Math.max(6, Math.floor((w - gap * (steps.length - 1)) / steps.length));
    const bars = steps
      .map((s, i) => {
        const cached = Number(s.cached_tokens || 0);
        const fresh = Number(s.fresh_tokens || 0);
        const total = cached + fresh;
        const cH = Math.round((cached / maxTok) * (h - 14));
        const fH = Math.round((fresh / maxTok) * (h - 14));
        const x = i * (bw + gap);
        const yFresh = h - fH;
        const yCached = yFresh - cH;
        const title = `Step ${s.step}: ${fmtNum(cached)} cached / ${fmtNum(fresh)} fresh (${s.hit_pct ?? 0}% hit, total ${fmtNum(total)})`;
        return `<g><title>${escHtml(title)}</title><rect class="cache-bar-fresh" x="${x}" y="${yFresh}" width="${bw}" height="${fH}" rx="2"/><rect class="cache-bar-cached" x="${x}" y="${yCached}" width="${bw}" height="${cH}" rx="2"/></g>`;
      })
      .join('');
    return `
      <div class="cache-chart-wrap">
        <svg viewBox="0 0 ${w} ${h}" class="cache-chart-svg" preserveAspectRatio="none">${bars}</svg>
        <div class="cache-legend">
          <span><i class="cache-swatch cache-bar-cached"></i>Cached</span>
          <span><i class="cache-swatch cache-bar-fresh"></i>Fresh</span>
        </div>
      </div>
    `;
  }

  function renderCachePanel(cm) {
    if (!cm || !cm.available) {
      return `
        <div class="usage-section cache-panel">
          <div class="cache-header">
            <h3>Prompt Cache &amp; Context Window</h3>
            <span class="cache-fresh-badge cache-cold">No transcript</span>
          </div>
          <div class="cache-empty">No active <code>transcript.jsonl</code> found yet. Start a session to track cache hit rate, TTL freshness, compactions, and tool payload sizes.</div>
        </div>
      `;
    }
    const fresh = String(cm.cache_freshness || 'unknown');
    const freshLabel =
      fresh === 'hot' ? 'Hot' : fresh === 'warm' ? 'Warm' : fresh === 'cold' ? 'Cold' : 'Unknown';
    const ctxPct =
      cm.context_usage_pct != null ? Math.min(100, Math.max(0, Number(cm.context_usage_pct))) : 0;
    const delta = Number(cm.last_step_delta || 0);
    const deltaStr = `${delta >= 0 ? '+' : ''}${fmtNum(delta)}`;
    const toolRows =
      Array.isArray(cm.top_tools) && cm.top_tools.length
        ? cm.top_tools
            .map(
              (t) =>
                `<tr><td>${escHtml(t.name)}</td><td>${fmtBytes(t.bytes)}</td><td>${Number(t.share_pct || 0).toFixed(1)}%</td></tr>`
            )
            .join('')
        : '<tr><td colspan="3" style="opacity:.65">No tool payloads recorded yet.</td></tr>';

    return `
      <div class="usage-section cache-panel">
        <div class="cache-header">
          <h3>Prompt Cache &amp; Context Window</h3>
          <div class="cache-header-badges">
            ${cm.compaction_detected ? '<span class="cache-fresh-badge cache-warn">Compacted</span>' : ''}
            <span class="cache-fresh-badge cache-${escHtml(fresh)}">${freshLabel}${cm.cache_ttl_remaining_sec != null ? ` · TTL ${fmtTtl(cm.cache_ttl_remaining_sec)}` : ''}</span>
          </div>
        </div>
        <div class="cache-ctx-meta">
          <span>Context: <strong>${fmtNum(cm.context_tokens_used)}</strong> / ${fmtNum(cm.context_limit)} (${ctxPct.toFixed(1)}%)</span>
          ${cm.model ? `<span class="cache-model">${escHtml(cm.model)}</span>` : ''}
        </div>
        <div class="cache-ctx-track"><div class="cache-ctx-fill" style="width:${ctxPct}%"></div></div>
        <div class="usage-kpi-grid cache-kpi-grid">
          <div class="usage-kpi-card"><div class="usage-kpi-label">Last Hit</div><div class="usage-kpi-value">${fmtNum(cm.cache_hit_rate_pct, '%')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Session Avg</div><div class="usage-kpi-value">${fmtNum(cm.session_cache_hit_pct, '%')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Warm Avg</div><div class="usage-kpi-value">${fmtNum(cm.warm_cache_avg_pct, '%')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Last Delta</div><div class="usage-kpi-value">${deltaStr}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Compactions</div><div class="usage-kpi-value">${fmtNum(cm.compaction_count || 0)}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Max Tool</div><div class="usage-kpi-value">${fmtBytes(cm.largest_tool_bytes)}</div></div>
        </div>
        ${renderCacheChart(cm.steps)}
        <table class="usage-table" style="margin-top:8px">
          <thead><tr><th>Tool</th><th>Payload</th><th>Share</th></tr></thead>
          <tbody>${toolRows}</tbody>
        </table>
      </div>
    `;
  }

  async function loadUsage() {
    bodyEl.innerHTML =
      '<div style="padding:16px;opacity:.75">Loading local usage &amp; speed telemetry…</div>';
    try {
      const [sumRes, sesRes, cmRes] = await Promise.all([
        fetch('./api/usage/summary'),
        fetch('./api/usage/sessions'),
        fetch('./api/usage/cache-monitor').catch(() => null),
      ]);
      const sum = await sumRes.json();
      const ses = await sesRes.json();
      const cm = cmRes && cmRes.ok ? await cmRes.json() : sum.cache_monitor || null;
      const sessions = Array.isArray(ses.sessions) ? ses.sessions : [];
      bodyEl.innerHTML = `
        <div class="usage-actions-row">
          <button id="usage-export-json" class="text-btn" type="button">Export JSON</button>
          <span style="font-size:12px;opacity:.7;align-self:center;">
            Source: ${sum.available ? 'local cache monitor &amp; usage telemetry' : 'waiting for usage telemetry'}
          </span>
        </div>
        ${renderCachePanel(cm)}
        <div class="usage-kpi-grid">
          <div class="usage-kpi-card"><div class="usage-kpi-label">Speed (TPS)</div><div class="usage-kpi-value">${fmtNum(sum.tps, ' tok/s')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">TTFT</div><div class="usage-kpi-value">${fmtNum(sum.ttft_ms, ' ms')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Cache Hit</div><div class="usage-kpi-value">${fmtNum(sum.cache_hit_rate_pct, '%')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Context</div><div class="usage-kpi-value">${fmtNum(sum.context_usage_pct, '%')}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Today Tokens</div><div class="usage-kpi-value">${fmtNum(sum.today_tokens)}</div></div>
          <div class="usage-kpi-card"><div class="usage-kpi-label">Today Cost</div><div class="usage-kpi-value">$${Number(sum.today_cost_usd || 0).toFixed(4)}</div></div>
        </div>
        <div class="usage-section">
          <h3>Top Models</h3>
          <table class="usage-table"><thead><tr><th>Model</th><th>Tokens</th><th>Cost</th></tr></thead>
          <tbody>${renderRows(sum.top_models, 'No model usage recorded yet.')}</tbody></table>
        </div>
        <div class="usage-section">
          <h3>Top Projects</h3>
          <table class="usage-table"><thead><tr><th>Project</th><th>Tokens</th><th>Cost</th></tr></thead>
          <tbody>${renderRows(sum.top_projects, 'No project usage recorded yet.')}</tbody></table>
        </div>
        <div class="usage-section">
          <h3>Sessions (${sessions.length})</h3>
          <table class="usage-table"><thead><tr><th>Session</th><th>Tokens</th><th>Client</th></tr></thead>
          <tbody>${
            sessions.length
              ? sessions
                  .slice(0, 10)
                  .map(
                    (s) =>
                      `<tr><td>${String(s.title || s.id || 'session')}</td><td>${fmtNum(s.totalTokens || 0)}</td><td>${String(s.client || 'cli')}</td></tr>`
                  )
                  .join('')
              : '<tr><td colspan="3" style="opacity:.65">No sessions found.</td></tr>'
          }</tbody></table>
        </div>
      `;
      const expBtn = document.getElementById('usage-export-json');
      if (expBtn) {
        expBtn.addEventListener('click', () => {
          window.open('./api/usage/export?format=json', '_blank');
        });
      }
    } catch (err) {
      bodyEl.innerHTML = `<div style="padding:16px;color:var(--danger,#ef4444)">Failed to load usage telemetry: ${String(err)}</div>`;
    }
  }

  btnOpen.addEventListener('click', () => {
    modal.classList.remove('hidden');
    loadUsage();
  });
  if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));
  if (btnRefresh) btnRefresh.addEventListener('click', loadUsage);
  modal.addEventListener('click', (ev) => {
    if (ev.target === modal) modal.classList.add('hidden');
  });
})();
