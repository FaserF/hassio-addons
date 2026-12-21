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

  let activeTab = 'live';

  function fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec || 0)));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ${s % 60}s`;
    return `${Math.floor(m / 60)}h ${m % 60}m`;
  }

  function renderInsightsPanel(ins) {
    if (!ins || !ins.available) {
      return '<div class="usage-section cache-panel"><div class="cache-empty">No conversation transcripts found yet for multi-session insights.</div></div>';
    }
    const t = ins.totals || {};
    const totalTok =
      Number(t.input_tokens || 0) + Number(t.cache_read_tokens || 0) + Number(t.output_tokens || 0);
    const hours = Array.isArray(ins.hours_utc) ? ins.hours_utc : [];
    const maxH = Math.max(1, ...hours);
    const hourBars = hours
      .map(
        (c, h) =>
          `<div class="insight-hour-col" title="${String(h).padStart(2, '0')}:00 UTC — ${c} events"><div class="insight-hour-bar" style="height:${Math.round((c / maxH) * 100)}%"></div><span>${String(h).padStart(2, '0')}</span></div>`
      )
      .join('');
    const tools = Array.isArray(ins.top_tools) ? ins.top_tools : [];
    const maxTool = Math.max(1, ...tools.map((x) => Number(x.count || 0)));
    const toolBars = tools.length
      ? tools
          .map(
            (x) =>
              `<div class="insight-tool-row"><span class="insight-tool-lbl">${escHtml(x.name)}</span><div class="insight-tool-track"><div class="insight-tool-fill" style="width:${Math.round((Number(x.count || 0) / maxTool) * 100)}%"></div></div><span class="insight-tool-val">${fmtNum(x.count)} (${Number(x.share_pct || 0).toFixed(1)}%)</span></div>`
          )
          .join('')
      : '<div class="cache-empty">No tool calls recorded yet.</div>';
    const models = Array.isArray(ins.models) ? ins.models : [];
    const modelRows = models.length
      ? models
          .map(
            (m) =>
              `<tr><td>${escHtml(m.name)}</td><td>${fmtNum(m.turns)}</td><td>${fmtNum(m.input_tokens)}</td><td>${fmtNum(m.cache_read_tokens)}</td><td>${fmtNum(m.output_tokens)}</td><td>${Number(m.cache_hit_pct || 0).toFixed(1)}%</td></tr>`
          )
          .join('')
      : '<tr><td colspan="6" style="opacity:.65">No model usage recorded yet.</td></tr>';
    const recents = Array.isArray(ins.recent_sessions) ? ins.recent_sessions : [];
    const sessionRows = recents.length
      ? recents
          .map(
            (s) =>
              `<tr><td><code>${escHtml(String(s.id || '').slice(0, 8))}</code></td><td>${escHtml(
                String(s.started_at || '—')
                  .slice(0, 16)
                  .replace('T', ' ')
              )}</td><td>${fmtDur(s.duration_sec)}</td><td>${fmtNum(s.turns)}</td><td>${fmtNum(s.total_tokens)}</td><td>${Number(s.cache_hit_pct || 0).toFixed(1)}%</td><td>${fmtNum(s.errors)}</td></tr>`
          )
          .join('')
      : '<tr><td colspan="7" style="opacity:.65">No sessions found.</td></tr>';

    return `
      <div class="usage-kpi-grid">
        <div class="usage-kpi-card"><div class="usage-kpi-label">Sessions</div><div class="usage-kpi-value">${fmtNum(t.sessions)}</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Days Active</div><div class="usage-kpi-value">${fmtNum(ins.days_active)}</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Msgs / Day</div><div class="usage-kpi-value">${Number(ins.msgs_per_day || 0).toFixed(1)}</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Streak</div><div class="usage-kpi-value">${fmtNum(ins.longest_streak_days)}d</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Avg Session</div><div class="usage-kpi-value">${fmtDur(ins.avg_session_sec)}</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Total Tokens</div><div class="usage-kpi-value">${fmtNum(totalTok)}</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Cache Hit</div><div class="usage-kpi-value">${Number(ins.cache_hit_pct || 0).toFixed(1)}%</div></div>
        <div class="usage-kpi-card"><div class="usage-kpi-label">Errors</div><div class="usage-kpi-value">${fmtNum(t.errors)}</div></div>
      </div>
      <div class="usage-section cache-panel">
        <h3>Activity by Hour (UTC)${ins.busiest_day_utc ? ` · Busiest: ${escHtml(ins.busiest_day_utc)}` : ''}</h3>
        <div class="insight-hours">${hourBars}</div>
      </div>
      <div class="usage-section">
        <h3>Models</h3>
        <table class="usage-table"><thead><tr><th>Model</th><th>Turns</th><th>Input</th><th>Cache Read</th><th>Output</th><th>Hit %</th></tr></thead>
        <tbody>${modelRows}</tbody></table>
      </div>
      <div class="usage-section">
        <h3>Top Tools</h3>
        ${toolBars}
      </div>
      <div class="usage-section">
        <h3>Recent Sessions</h3>
        <table class="usage-table"><thead><tr><th>ID</th><th>Started (UTC)</th><th>Duration</th><th>Turns</th><th>Tokens</th><th>Cache %</th><th>Errors</th></tr></thead>
        <tbody>${sessionRows}</tbody></table>
      </div>
    `;
  }

  function usageApi(path) {
    return typeof window.apiPath === 'function' ? window.apiPath(path) : `.${path}`;
  }

  async function loadUsage(silent = false) {
    if (!silent && !bodyEl.dataset.loaded) {
      bodyEl.innerHTML =
        '<div style="padding:16px;opacity:.75">Loading local usage &amp; speed telemetry…</div>';
    }
    try {
      const [sumRes, sesRes, cmRes, insRes] = await Promise.all([
        fetch(usageApi('/api/usage/summary')),
        fetch(usageApi('/api/usage/sessions')),
        fetch(usageApi('/api/usage/cache-monitor')).catch(() => null),
        fetch(usageApi('/api/usage/insights')).catch(() => null),
      ]);
      const sum = await sumRes.json();
      const ses = await sesRes.json();
      const cm = cmRes && cmRes.ok ? await cmRes.json() : sum.cache_monitor || null;
      const ins = insRes && insRes.ok ? await insRes.json() : null;
      const sessions = Array.isArray(ses.sessions) ? ses.sessions : [];

      const liveHtml = `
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

      bodyEl.innerHTML = `
        <div class="usage-actions-row">
          <div class="usage-tabs">
            <button type="button" class="usage-tab ${activeTab === 'live' ? 'active' : ''}" data-tab="live">Live Cache</button>
            <button type="button" class="usage-tab ${activeTab === 'insights' ? 'active' : ''}" data-tab="insights">Insights (All Sessions)</button>
          </div>
          <button id="usage-export-json" class="text-btn" type="button">Export JSON</button>
          <a class="text-btn" href="./api/usage/insights/report" target="_blank" rel="noopener noreferrer">Open HTML Report</a>
        </div>
        <div id="usage-tab-live" class="${activeTab === 'live' ? '' : 'hidden'}">${liveHtml}</div>
        <div id="usage-tab-insights" class="${activeTab === 'insights' ? '' : 'hidden'}">${renderInsightsPanel(ins)}</div>
      `;

      bodyEl.querySelectorAll('.usage-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.tab || 'live';
          bodyEl
            .querySelectorAll('.usage-tab')
            .forEach((b) => b.classList.toggle('active', b === btn));
          document
            .getElementById('usage-tab-live')
            ?.classList.toggle('hidden', activeTab !== 'live');
          document
            .getElementById('usage-tab-insights')
            ?.classList.toggle('hidden', activeTab !== 'insights');
        });
      });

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
