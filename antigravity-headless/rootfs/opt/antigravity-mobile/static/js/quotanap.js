/* QuotaNap Live Telemetry HUD & Manual Checkpoint/Poll Controls */
(() => {
  'use strict';

  const pill = document.getElementById('pill-quotanap');
  if (!pill) return;

  let latest = null;
  let modalEl = null;

  async function refreshStatus() {
    try {
      const res = await fetch('./api/quotanap/status', { credentials: 'same-origin' });
      if (!res.ok) return;
      const data = await res.json();
      latest = data;
      const light = data.traffic_light || 'green';
      pill.className = `qn-pill ${light}`;
      const pct = data.remaining_5h_pct != null ? `${Math.round(data.remaining_5h_pct)}%` : '—';
      const vel = data.burn_rate_pct_per_hr ? ` · ${data.burn_rate_pct_per_hr}%/h` : '';
      pill.innerHTML = `<span class="qn-dot"></span><span>QuotaNap ${pct}${vel}</span>`;
      if (modalEl && !modalEl.classList.contains('hidden')) renderModal();
    } catch (_) {
      // Non-fatal background HUD refresh
    }
  }

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'modal-backdrop hidden';
    modalEl.innerHTML = `
      <div class="modal-card" style="max-width:540px;width:92vw">
        <div class="modal-header">
          <strong>QuotaNap Guardrails</strong>
          <button type="button" class="icon-btn" id="qn-close">✕</button>
        </div>
        <div id="qn-body" style="padding:12px 0"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
          <button type="button" class="secondary-btn" id="qn-poll">Poll Now</button>
          <button type="button" class="primary-btn" id="qn-checkpoint">Checkpoint Now</button>
        </div>
      </div>`;
    document.body.appendChild(modalEl);
    modalEl
      .querySelector('#qn-close')
      .addEventListener('click', () => modalEl.classList.add('hidden'));
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) modalEl.classList.add('hidden');
    });
    modalEl.querySelector('#qn-poll').addEventListener('click', async () => {
      await fetch('./api/quotanap/poll', { method: 'POST', credentials: 'same-origin' });
      await refreshStatus();
    });
    modalEl.querySelector('#qn-checkpoint').addEventListener('click', async () => {
      await fetch('./api/quotanap/checkpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ reason: 'manual_ui' }),
      });
      await refreshStatus();
    });
    return modalEl;
  }

  function renderModal() {
    const body = ensureModal().querySelector('#qn-body');
    const d = latest || {};
    const handoff = d.handoff
      ? JSON.stringify(d.handoff, null, 2)
      : 'No active .quotanap/handoff.json';
    if (!body.dataset.initialized) {
      body.dataset.initialized = '1';
      body.innerHTML = `
        <div class="qn-modal-grid">
          <div class="qn-stat"><div class="qn-stat-k">State</div><div class="qn-stat-v" data-qn="state"></div></div>
          <div class="qn-stat"><div class="qn-stat-k">5h Remaining</div><div class="qn-stat-v" data-qn="rem5h"></div></div>
          <div class="qn-stat"><div class="qn-stat-k">Burn Velocity</div><div class="qn-stat-v" data-qn="vel"></div></div>
          <div class="qn-stat"><div class="qn-stat-k">Dynamic Red Floor</div><div class="qn-stat-v" data-qn="floor"></div></div>
        </div>
        <div data-qn="breaker" style="font-size:0.82rem;color:#f59e0b;margin-bottom:8px;display:none"></div>
        <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:4px">Active Handoff (.quotanap/handoff.json)</div>
        <pre class="qn-handoff-pre" data-qn="handoff"></pre>`;
    }
    body.querySelector('[data-qn="state"]').textContent = (
      d.traffic_light || 'green'
    ).toUpperCase();
    body.querySelector('[data-qn="rem5h"]').textContent =
      d.remaining_5h_pct != null ? `${d.remaining_5h_pct.toFixed(1)}%` : '—';
    body.querySelector('[data-qn="vel"]').textContent = `${d.burn_rate_pct_per_hr ?? 0}%/hr`;
    body.querySelector('[data-qn="floor"]').textContent = `${d.dynamic_red_floor_pct ?? 10}%`;
    const br = body.querySelector('[data-qn="breaker"]');
    if (d.breaker_reason) {
      br.textContent = `Breaker: ${d.breaker_reason}`;
      br.style.display = '';
    } else {
      br.style.display = 'none';
    }
    body.querySelector('[data-qn="handoff"]').textContent = handoff;
  }

  pill.addEventListener('click', () => {
    ensureModal().classList.remove('hidden');
    renderModal();
    void refreshStatus();
  });

  void refreshStatus();
  setInterval(refreshStatus, 15000);
})();
