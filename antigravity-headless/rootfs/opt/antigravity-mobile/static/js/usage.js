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

  async function loadUsage() {
    bodyEl.innerHTML =
      '<div style="padding:16px;opacity:.75">Loading local usage &amp; speed telemetry…</div>';
    try {
      const [sumRes, sesRes] = await Promise.all([
        fetch('./api/usage/summary'),
        fetch('./api/usage/sessions'),
      ]);
      const sum = await sumRes.json();
      const ses = await sesRes.json();
      const sessions = Array.isArray(ses.sessions) ? ses.sessions : [];
      bodyEl.innerHTML = `
        <div class="usage-actions-row">
          <button id="usage-export-json" class="text-btn" type="button">Export JSON</button>
          <span style="font-size:12px;opacity:.7;align-self:center;">
            Source: ${sum.available ? 'antigravity-usage-monitor (local-first)' : 'waiting for usage telemetry'}
          </span>
        </div>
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
