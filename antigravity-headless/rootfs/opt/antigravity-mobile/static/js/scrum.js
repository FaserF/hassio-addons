/* 24/7 Scrum Dashboard, Live Subtask Queue & Native ha-omniroute Pre-Filter UI */
(function () {
  const COLUMNS = [
    { key: 'backlog', label: 'Backlog (Ideas)' },
    { key: 'planned', label: 'Planned / Scheduled' },
    { key: 'active', label: 'Queued & Running', statuses: ['queued', 'running'] },
    { key: 'paused_quota', label: 'Paused (Quota)' },
    { key: 'archive', label: 'Done / Failed', statuses: ['done', 'failed'] },
  ];

  const state = {
    tasks: [],
    repos: [],
    settings: {
      default_model: 'hydrogen',
      default_thinking: 'medium',
      omnifilter_enabled: true,
      omnifilter_model: 'auto/smart',
      omnifilter_mode: 'auto_apply',
      auto_dispatch_enabled: true,
      auto_quota_recovery: true,
    },
    dbBackend: { backend: 'sqlite' },
    omnirouteAvailable: false,
    open: false,
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function apiJson(url, opts = {}) {
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...opts,
      });
      if (!res.ok) {
        return { ok: false, error: `http_${res.status}` };
      }
      return await res.json();
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }

  async function refreshAll() {
    try {
      const [scrumData, repoData] = await Promise.all([
        apiJson('./api/scrum/tasks'),
        apiJson('./api/repos'),
      ]);
      if (scrumData && scrumData.ok) {
        state.tasks = scrumData.tasks || [];
        state.settings = scrumData.settings || state.settings;
        state.dbBackend = scrumData.dbBackend || state.dbBackend;
        state.omnirouteAvailable = Boolean(scrumData.omnirouteAvailable);
      }
      if (repoData && repoData.ok) {
        state.repos = repoData.repos || [];
      }
      render();
    } catch (err) {
      console.error('Scrum refresh failed:', err);
    }
  }

  async function runPrefilterPreview() {
    const promptEl = document.getElementById('scrum-prompt');
    const repoEl = document.getElementById('scrum-repo');
    const pfEl = document.getElementById('scrum-prefilter');
    if (!promptEl || !promptEl.value.trim()) return;
    const mode = pfEl && pfEl.value === 'compress' ? 'compress' : 'new_chat';
    const res = await apiJson('./api/scrum/prefilter', {
      method: 'POST',
      body: JSON.stringify({
        prompt: promptEl.value,
        mode,
        model: state.settings.omnifilter_model || 'auto/smart',
        repo_path: repoEl ? repoEl.value : '',
      }),
    });
    if (res && res.ok && res.optimized) {
      promptEl.value = res.optimized;
    } else if (window.__agyShowToast) {
      window.__agyShowToast(
        'OmniRoute Pre-Filter unavailable: ' + ((res && res.error) || 'offline')
      );
    }
  }

  async function createTask(statusOverride) {
    const titleEl = document.getElementById('scrum-title');
    const repoEl = document.getElementById('scrum-repo');
    const prioEl = document.getElementById('scrum-prio');
    const modelEl = document.getElementById('scrum-model');
    const thinkEl = document.getElementById('scrum-thinking');
    const schedEl = document.getElementById('scrum-schedule');
    const promptEl = document.getElementById('scrum-prompt');
    const pfEl = document.getElementById('scrum-prefilter');

    const rawPrompt = ((promptEl && promptEl.value) || '').trim();
    if (!rawPrompt) return;

    let finalPrompt = rawPrompt;
    const pfMode = pfEl ? pfEl.value : 'auto';
    if (
      state.settings.omnifilter_enabled &&
      state.settings.omnifilter_mode === 'auto_apply' &&
      pfMode !== 'off' &&
      state.omnirouteAvailable
    ) {
      const pf = await apiJson('./api/scrum/prefilter', {
        method: 'POST',
        body: JSON.stringify({
          prompt: rawPrompt,
          mode: pfMode === 'compress' ? 'compress' : 'new_chat',
          model: state.settings.omnifilter_model || 'auto/smart',
          repo_path: repoEl ? repoEl.value : '',
        }),
      });
      if (pf && pf.ok && pf.optimized) {
        finalPrompt = pf.optimized;
      }
    }

    let scheduleAt = null;
    if (schedEl && schedEl.value) {
      const parsed = Date.parse(schedEl.value);
      if (!Number.isNaN(parsed)) scheduleAt = parsed / 1000.0;
    }

    await apiJson('./api/scrum/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: (titleEl && titleEl.value.trim()) || rawPrompt.slice(0, 60),
        repo_path: repoEl ? repoEl.value : '',
        priority: prioEl ? prioEl.value : 'P2',
        model: (modelEl && modelEl.value.trim()) || state.settings.default_model || 'hydrogen',
        thinking_level: (thinkEl && thinkEl.value) || state.settings.default_thinking || 'medium',
        schedule_at: scheduleAt,
        prefilter_mode: pfMode,
        raw_prompt: rawPrompt,
        prompt: finalPrompt,
        status: statusOverride || (scheduleAt ? 'planned' : 'backlog'),
      }),
    });

    if (titleEl) titleEl.value = '';
    if (promptEl) promptEl.value = '';
    if (schedEl) schedEl.value = '';
    await refreshAll();
  }

  async function moveTask(taskId, status) {
    await apiJson(`./api/scrum/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await refreshAll();
  }

  async function dispatchTask(taskId) {
    await apiJson(`./api/scrum/tasks/${encodeURIComponent(taskId)}/dispatch`, { method: 'POST' });
    await refreshAll();
  }

  async function deleteTask(taskId) {
    await apiJson(`./api/scrum/tasks/${encodeURIComponent(taskId)}`, { method: 'DELETE' });
    await refreshAll();
  }

  async function addSubtask(taskId, inputEl) {
    const prompt = (inputEl.value || '').trim();
    if (!prompt) return;
    inputEl.value = '';
    await apiJson(`./api/scrum/tasks/${encodeURIComponent(taskId)}/subtasks`, {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
    await refreshAll();
  }

  async function toggleSetting(key) {
    const next = !state.settings[key];
    const res = await apiJson('./api/scrum/settings', {
      method: 'POST',
      body: JSON.stringify({ [key]: next }),
    });
    if (res && res.ok) {
      state.settings = res.settings;
      render();
    }
  }

  function render() {
    const body = document.getElementById('scrum-modal-body');
    if (!body) return;

    const repoOpts = [
      `<option value="">(Active Workspace)</option>`,
      ...state.repos.map(
        (r) =>
          `<option value="${esc(r.path)}">${esc(r.name)} (${esc(r.branch)}${r.dirty ? '*' : ''})</option>`
      ),
    ].join('');

    const dbLabel =
      state.dbBackend.backend === 'mariadb'
        ? `MariaDB (${esc(state.dbBackend.host || 'addon')})`
        : 'SQLite';

    const omniLabel = state.omnirouteAvailable
      ? `OmniRoute: ${esc(state.settings.omnifilter_model || 'auto/smart')} (${state.settings.omnifilter_enabled ? 'ON' : 'OFF'})`
      : 'OmniRoute: Offline';

    const colsHtml = COLUMNS.map((col) => {
      const allowed = col.statuses || [col.key];
      const items = state.tasks.filter((t) => allowed.includes(t.status));
      const cards = items
        .map((t) => {
          const subs = (t.subtasks || [])
            .map(
              (s) =>
                `<div class="scrum-subtask-item"><span>↳ ${esc(s.prompt)}</span><span>${esc(s.status)}</span></div>`
            )
            .join('');
          return `
            <div class="scrum-card" data-task-id="${esc(t.task_id)}">
              <div class="scrum-card-top">
                <span class="scrum-prio ${esc(t.priority)}">${esc(t.priority)}</span>
                <span class="scrum-badge">${esc(t.status)}</span>
              </div>
              <div class="scrum-card-title">${esc(t.title)}</div>
              <div class="scrum-card-meta">
                <span>📁 ${esc((t.repo_path || 'default').split('/').pop())}</span>
                <span>🤖 ${esc(t.model)} / ${esc(t.thinking_level)}</span>
              </div>
              <div class="scrum-card-prompt">${esc(t.prompt)}</div>
              ${t.error_summary ? `<div class="scrum-card-meta" style="color:#f87171">${esc(t.error_summary)}</div>` : ''}
              ${subs ? `<div class="scrum-subtasks">${subs}</div>` : ''}
              <div class="scrum-subtask-form">
                <input class="scrum-input scrum-sub-input" type="text" placeholder="Add subtask (queues live if running)…" />
                <button class="scrum-btn-sm scrum-sub-add" type="button">+Sub</button>
              </div>
              <div class="scrum-card-actions">
                ${t.status === 'backlog' ? `<button class="scrum-btn-sm" data-move="planned">Plan</button>` : ''}
                ${t.status !== 'running' ? `<button class="scrum-btn-sm primary" data-dispatch="1">Run Now</button>` : ''}
                ${t.status !== 'done' ? `<button class="scrum-btn-sm" data-move="done">Done</button>` : ''}
                <button class="scrum-btn-sm danger" data-delete="1">✕</button>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="scrum-col">
          <div class="scrum-col-hdr"><span>${esc(col.label)}</span><span>${items.length}</span></div>
          ${cards || `<div style="font-size:12px;color:var(--text-muted,#7b8494);padding:8px 0;">Empty</div>`}
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="scrum-toolbar">
        <div class="scrum-badges">
          <span class="scrum-badge ok">DB: ${dbLabel}</span>
          <span class="scrum-badge ${state.omnirouteAvailable ? 'ok' : ''}">${omniLabel}</span>
          <span class="scrum-badge ${state.settings.auto_dispatch_enabled ? 'ok' : ''}">24/7 Dispatch: ${state.settings.auto_dispatch_enabled ? 'ON' : 'OFF'}</span>
          <span class="scrum-badge ${state.settings.auto_quota_recovery ? 'ok' : ''}">Quota Recovery: ${state.settings.auto_quota_recovery ? 'ON' : 'OFF'}</span>
        </div>
        <div class="scrum-badges">
          <button id="scrum-toggle-omni" class="scrum-btn-sm" type="button">Toggle OmniFilter</button>
          <button id="scrum-toggle-dispatch" class="scrum-btn-sm" type="button">Toggle 24/7</button>
          <button id="scrum-refresh" class="scrum-btn-sm" type="button">Refresh</button>
        </div>
      </div>

      <div class="scrum-composer">
        <div class="scrum-composer-row">
          <input id="scrum-title" class="scrum-input" type="text" placeholder="Task title (optional)…" />
          <select id="scrum-repo" class="scrum-select" title="Target repository">${repoOpts}</select>
          <select id="scrum-prio" class="scrum-select" title="Priority">
            <option value="P0">P0 Critical</option>
            <option value="P1">P1 High</option>
            <option value="P2" selected>P2 Medium</option>
            <option value="P3">P3 Low</option>
          </select>
          <input id="scrum-model" class="scrum-input" type="text" value="${esc(state.settings.default_model || 'hydrogen')}" placeholder="Model (hydrogen)" />
          <select id="scrum-thinking" class="scrum-select" title="Thinking Level">
            <option value="low">Thinking: Low</option>
            <option value="medium" selected>Thinking: Medium</option>
            <option value="high">Thinking: High</option>
            <option value="xhigh">Thinking: XHigh</option>
          </select>
          <input id="scrum-schedule" class="scrum-input" type="datetime-local" title="Optional schedule time" />
        </div>
        <textarea id="scrum-prompt" class="scrum-textarea" placeholder="Write raw thoughts or /commands (e.g. /plan /grill-me ...). OmniRoute auto/smart converts to clean EN prompt on New Chat."></textarea>
        <div class="scrum-composer-actions">
          <div style="display:flex;gap:8px;align-items:center;">
            <select id="scrum-prefilter" class="scrum-select" style="width:auto;">
              <option value="auto">OmniFilter: Auto (New Chat EN)</option>
              <option value="compress">OmniFilter: Compress Only</option>
              <option value="off">OmniFilter: Off</option>
            </select>
            <button id="scrum-btn-preview-pf" class="scrum-btn-sm" type="button">Preview OmniFilter</button>
          </div>
          <div style="display:flex;gap:8px;">
            <button id="scrum-btn-backlog" class="scrum-btn-sm" type="button">+ Backlog Idea</button>
            <button id="scrum-btn-plan" class="scrum-btn-sm primary" type="button">+ Plan & Auto-Run</button>
          </div>
        </div>
      </div>

      <div class="scrum-board">${colsHtml}</div>
    `;

    // Wire events
    body
      .querySelector('#scrum-toggle-omni')
      ?.addEventListener('click', () => toggleSetting('omnifilter_enabled'));
    body
      .querySelector('#scrum-toggle-dispatch')
      ?.addEventListener('click', () => toggleSetting('auto_dispatch_enabled'));
    body.querySelector('#scrum-refresh')?.addEventListener('click', refreshAll);
    body.querySelector('#scrum-btn-preview-pf')?.addEventListener('click', runPrefilterPreview);
    body
      .querySelector('#scrum-btn-backlog')
      ?.addEventListener('click', () => createTask('backlog'));
    body.querySelector('#scrum-btn-plan')?.addEventListener('click', () => createTask('planned'));

    body.querySelectorAll('.scrum-card').forEach((card) => {
      const tid = card.getAttribute('data-task-id');
      card.querySelectorAll('[data-move]').forEach((btn) => {
        btn.addEventListener('click', () => moveTask(tid, btn.getAttribute('data-move')));
      });
      card.querySelector('[data-dispatch]')?.addEventListener('click', () => dispatchTask(tid));
      card.querySelector('[data-delete]')?.addEventListener('click', () => deleteTask(tid));
      const subInput = card.querySelector('.scrum-sub-input');
      const subBtn = card.querySelector('.scrum-sub-add');
      subBtn?.addEventListener('click', () => addSubtask(tid, subInput));
      subInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addSubtask(tid, subInput);
      });
    });
  }

  function open() {
    const modal = document.getElementById('scrum-modal');
    if (!modal) return;
    state.open = true;
    modal.classList.remove('hidden');
    refreshAll();
  }

  function close() {
    const modal = document.getElementById('scrum-modal');
    if (!modal) return;
    state.open = false;
    modal.classList.add('hidden');
  }

  function handleWsMessage(msg) {
    if (!msg || msg.type !== 'scrum_update') return;
    if (Array.isArray(msg.tasks)) state.tasks = msg.tasks;
    if (msg.settings) state.settings = msg.settings;
    if (msg.dbBackend) state.dbBackend = msg.dbBackend;
    if (state.open) render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btn-top-scrum')?.addEventListener('click', open);
    document.getElementById('btn-close-scrum')?.addEventListener('click', close);
  });

  window.ScrumUI = { open, close, refreshAll, handleWsMessage };
})();
