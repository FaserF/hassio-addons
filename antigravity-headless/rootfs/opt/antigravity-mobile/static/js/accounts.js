/* Multi-Account Usage & Quota Overview Controller */
(function () {
  'use strict';

  const state = {
    data: null,
    loading: false,
    switching: null,
    lastError: null,
    modalTimer: null,
  };

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function fmtPct(val) {
    if (typeof val !== 'number' || Number.isNaN(val)) return '—';
    const pct = val <= 1.0 && val > 0 ? val * 100 : val;
    return `${Math.round(pct)}%`;
  }

  function rawPct(val) {
    if (typeof val !== 'number' || Number.isNaN(val)) return null;
    const pct = val <= 1.0 && val > 0 ? val * 100 : val;
    return Math.max(0, Math.min(100, pct));
  }

  function fmtCountdown(iso) {
    if (!iso) return '';
    const ts = Date.parse(iso);
    if (Number.isNaN(ts)) return '';
    const diffSec = Math.max(0, Math.floor((ts - Date.now()) / 1000));
    if (diffSec === 0) return 'now';
    const d = Math.floor(diffSec / 86400);
    const h = Math.floor((diffSec % 86400) / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  function barColorClass(pct) {
    if (pct === null) return '';
    if (pct <= 15) return 'quota-bar-crit';
    if (pct <= 40) return 'quota-bar-warn';
    return 'quota-bar-ok';
  }

  function apiUrl(rel) {
    if (typeof window.__agyApiPath === 'function') {
      return window.__agyApiPath(rel);
    }
    return `./${String(rel || '').replace(/^\.\//, '')}`;
  }

  function renderTopbarPill() {
    const pill = $('pill-accounts');
    if (!pill) return;
    const d = state.data;
    pill.classList.remove('pill-ok', 'pill-warn', 'pill-crit');
    if (!d || !d.active_account) {
      const count = d && Array.isArray(d.accounts) ? d.accounts.length : 0;
      pill.textContent = count > 0 ? `${count} Accounts` : 'Accounts';
      return;
    }
    const shortEmail = String(d.active_account).split('@')[0];
    const gPct = rawPct(d.gemini_rem);
    const cPct = rawPct(d.claude_rem);
    const gStr = fmtPct(d.gemini_rem);
    const cStr = fmtPct(d.claude_rem);
    pill.textContent = `${shortEmail} · G ${gStr} · C ${cStr}`;
    const minPct = Math.min(gPct ?? 100, cPct ?? 100);
    if (d.quota_exhausted || d.tos_healthy === false || minPct <= 15) {
      pill.classList.add('pill-crit');
    } else if (minPct <= 40) {
      pill.classList.add('pill-warn');
    } else if (gPct !== null || cPct !== null) {
      pill.classList.add('pill-ok');
    }
  }

  function buildQuotaRow(label, pct, resetStr) {
    const row = el('div', 'quota-row');
    const lbl = el('div', 'quota-label');
    lbl.appendChild(el('span', '', label));
    const right = pct !== null ? `${Math.round(pct)}%` : '—';
    lbl.appendChild(el('span', '', resetStr ? `${right} · reset ${resetStr}` : right));
    row.appendChild(lbl);

    const track = el('div', 'quota-track');
    const fill = el('div', `quota-fill ${barColorClass(pct)}`.trim());
    fill.style.width = `${pct ?? 0}%`;
    track.appendChild(fill);
    row.appendChild(track);
    return row;
  }

  function renderModal() {
    const body = $('accounts-modal-body');
    if (!body) return;

    if (state.loading && !state.data) {
      body.replaceChildren(el('p', 'modal-muted', 'Loading account quotas…'));
      return;
    }

    const d = state.data || {};
    const active = d.active_account || '';
    const quotas = d.account_quotas || {};
    const accountList = Array.isArray(d.accounts) ? d.accounts.slice() : [];
    Object.keys(quotas).forEach((em) => {
      if (!accountList.includes(em)) accountList.push(em);
    });
    if (active && !accountList.includes(active)) {
      accountList.unshift(active);
    }

    const healthyCount =
      typeof d.healthy_accounts === 'number'
        ? d.healthy_accounts
        : accountList.filter((em) => (quotas[em] ? quotas[em].eligible !== false : true)).length;

    const frag = document.createDocumentFragment();

    const summaryBar = el('div', 'acct-summary-bar');
    const stats = el('div', 'acct-summary-stats');
    const s1 = el('span', 'acct-stat');
    s1.append(el('strong', '', accountList.length), ' accounts');
    const s2 = el('span', 'acct-stat');
    s2.append(el('strong', '', healthyCount), ' eligible');
    stats.append(s1, s2);
    if (d.context_usage_pct != null) {
      const s3 = el('span', 'acct-stat');
      s3.append('Ctx: ', el('strong', '', `${d.context_usage_pct}%`));
      stats.append(s3);
    }
    summaryBar.appendChild(stats);

    const addBtn = el('button', 'primary-btn acct-add-btn', '+ Add Account');
    addBtn.type = 'button';
    addBtn.id = 'btn-acct-add';
    addBtn.addEventListener('click', () => {
      closeModal();
      if (typeof window.__agyStartLogin === 'function') {
        window.__agyStartLogin();
      }
    });
    summaryBar.appendChild(addBtn);
    frag.appendChild(summaryBar);

    if (!accountList.length) {
      const empty = el('div', 'acct-empty');
      empty.appendChild(
        el('p', '', d.error ? `Status error: ${d.error}` : 'No Google accounts configured yet.')
      );
      const hint = el('p', 'modal-muted');
      hint.append('Click ', el('strong', '', '+ Add Account'), ' to sign in with Google OAuth.');
      empty.appendChild(hint);
      frag.appendChild(empty);
    } else {
      const list = el('div', 'acct-list');
      accountList.forEach((email) => {
        const info = quotas[email] || {};
        const isActive = email === active;
        const tosOk = info.tos_healthy !== false;
        let gwPct = rawPct(info.gemini_weekly_rem ?? (isActive ? d.gemini_weekly_rem : null));
        let gPct = rawPct(info.gemini_rem ?? (isActive ? d.gemini_rem : null));
        let cPct = rawPct(info.claude_rem ?? (isActive ? d.claude_rem : null));
        if (!tosOk) {
          gPct = 0;
          gwPct = 0;
          cPct = 0;
        } else {
          if (gwPct !== null && gPct !== null) gPct = Math.min(gPct, gwPct);
          if (gwPct === 0) gPct = 0;
        }
        const gReset = fmtCountdown(info.gemini_reset ?? (isActive ? d.gemini_reset : null));
        const gwReset = fmtCountdown(
          info.gemini_weekly_reset ?? (isActive ? d.gemini_weekly_reset : null)
        );
        const cReset = fmtCountdown(info.claude_reset ?? (isActive ? d.claude_reset : null));
        const exhausted = Boolean(info.quota_exhausted) || gwPct === 0 || gPct === 0;

        let badgeClass = 'acct-badge acct-badge-ok';
        let badgeText = 'Ready';
        if (!tosOk) {
          badgeClass = 'acct-badge acct-badge-crit';
          badgeText =
            info.tos_status === 'family_tos_ban'
              ? `Family ToS${info.tos_source_account ? ` (${info.tos_source_account})` : ''}`
              : info.tos_status || 'ToS Alert';
        } else if (exhausted) {
          badgeClass = 'acct-badge acct-badge-warn';
          badgeText =
            info.tos_status === 'family_quota_exhausted' ? 'Family Exhausted' : 'Exhausted';
        } else if (isActive) {
          badgeClass = 'acct-badge acct-badge-active';
          badgeText = 'Active';
        }

        const card = el('div', `acct-card ${isActive ? 'acct-card-active' : ''}`.trim());
        const top = el('div', 'acct-card-top');
        const emailWrap = el('div', 'acct-email-wrap');
        emailWrap.appendChild(el('div', 'acct-email', email));
        const subText =
          info.plan_tier === 'pro_trial'
            ? 'Pro Trial ($35/wk)'
            : info.plan_tier === 'pro'
              ? 'Pro ($100/wk)'
              : info.subscription || '';
        if (subText) {
          emailWrap.appendChild(el('span', 'acct-sub', subText));
        }
        const badges = el('div', 'acct-badges');
        if (info.family_group) {
          badges.appendChild(el('span', 'acct-badge acct-badge-ok', info.family_group));
        }
        badges.appendChild(el('span', badgeClass, badgeText));
        top.append(emailWrap, badges);
        card.appendChild(top);

        const qWrap = el('div', 'acct-quotas');
        qWrap.appendChild(buildQuotaRow('Gemini 5h', gPct, gReset));
        if (gwPct !== null || gwReset) {
          qWrap.appendChild(buildQuotaRow('Gemini 7d', gwPct, gwReset));
        }
        if (cPct !== null || cReset) {
          qWrap.appendChild(buildQuotaRow('Claude', cPct, cReset));
        }
        if (info.probing) {
          qWrap.appendChild(el('span', 'modal-muted', 'Refreshing quota in background…'));
        }
        card.appendChild(qWrap);

        const actions = el('div', 'acct-actions');
        if (isActive) {
          actions.appendChild(el('span', 'acct-active-note', 'Currently active in chat'));
        } else {
          const swBtn = el(
            'button',
            'secondary-btn acct-switch-btn',
            state.switching === email ? 'Switching…' : 'Switch'
          );
          swBtn.type = 'button';
          swBtn.disabled = state.switching === email;
          swBtn.addEventListener('click', () => switchAccount(email));
          actions.appendChild(swBtn);
        }
        const rmBtn = el('button', 'text-btn acct-logout-btn', 'Remove');
        rmBtn.type = 'button';
        rmBtn.addEventListener('click', () => logoutAccount(email));
        actions.appendChild(rmBtn);

        card.appendChild(actions);
        list.appendChild(card);
      });
      frag.appendChild(list);
    }

    body.replaceChildren(frag);
  }

  async function refresh(force) {
    state.loading = true;
    const refreshBtn = $('btn-refresh-accounts');
    if (refreshBtn) refreshBtn.disabled = true;
    renderModal();
    try {
      const resp = await fetch(apiUrl(`api/accounts/quotas${force ? '?force=1' : ''}`), {
        cache: 'no-store',
      });
      if (resp.ok) {
        state.data = await resp.json();
        state.lastError =
          state.data && state.data.ok === false ? state.data.error || 'Quota probe failed' : null;
      } else {
        state.lastError = `HTTP ${resp.status}`;
      }
    } catch (err) {
      state.lastError = err && err.message ? err.message : 'Network error';
    } finally {
      state.loading = false;
      if (refreshBtn) refreshBtn.disabled = false;
      renderTopbarPill();
      renderModal();
    }
  }

  async function switchAccount(email) {
    if (!email || state.switching) return;
    state.switching = email;
    renderModal();
    try {
      const resp = await fetch(apiUrl('api/accounts/switch'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: email }),
      });
      if (resp.ok) {
        await refresh(false);
        if (typeof window.__agyShowToast === 'function') {
          window.__agyShowToast(`Switched account to ${email}`);
        }
      }
    } finally {
      state.switching = null;
      renderModal();
    }
  }

  async function logoutAccount(email) {
    if (!email) return;
    const resp = await fetch(apiUrl('api/accounts/logout'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account: email }),
    });
    if (resp.ok) {
      await refresh(false);
    }
  }

  function openModal() {
    const modal = $('accounts-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    refresh(false);
    if (!state.modalTimer) {
      state.modalTimer = setInterval(() => {
        const m = $('accounts-modal');
        if (document.visibilityState === 'visible' && m && !m.classList.contains('hidden')) {
          refresh(false);
        }
      }, 60000);
    }
  }

  function closeModal() {
    const modal = $('accounts-modal');
    if (modal) modal.classList.add('hidden');
  }

  function handleWsMessage(msg) {
    if (msg && msg.type === 'accounts_quota' && msg.data) {
      state.data = msg.data;
      renderTopbarPill();
      const modal = $('accounts-modal');
      if (modal && !modal.classList.contains('hidden')) {
        renderModal();
      }
    }
  }

  function init() {
    const pill = $('pill-accounts');
    if (pill) pill.addEventListener('click', openModal);

    const closeBtn = $('btn-close-accounts');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const refreshBtn = $('btn-refresh-accounts');
    if (refreshBtn) refreshBtn.addEventListener('click', () => refresh(true));

    const modal = $('accounts-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    refresh(false);
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        refresh(false);
      }
    }, 60000);
  }

  window.AgyAccounts = {
    openModal,
    closeModal,
    refresh,
    handleWsMessage,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
