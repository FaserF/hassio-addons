/**
 * Interactive Home Assistant Add-on App Store & YAML Configurator.
 */

import { escapeHtml, renderConfigurator } from './configurator.js';
import { renderIngressPreview } from './ingress-preview.js';

const I18N = {
  en: {
    title: 'FaserF Home Assistant App Store',
    subtitle: 'Interactive catalog, live YAML configurator & Ingress preview',
    backHome: '← Overview',
    allDocs: 'Complete Docs',
    addRepo: 'Add Repository',
    searchPh: 'Search add-ons, slugs, descriptions…',
    allStages: 'All stages',
    stable: 'Stable',
    experimental: 'Experimental',
    allArch: 'All architectures',
    ingressOnly: 'Ingress only',
    sortName: 'Sort: Name',
    sortVersion: 'Sort: Version',
    sortFields: 'Sort: Options',
    totalApps: 'Active Add-ons',
    stableApps: 'Stable Release',
    ingressApps: 'Ingress Web UI',
    arm64Apps: 'ARM64 Ready',
    configure: 'Configure',
    docs: 'Docs',
    install: 'Install',
    tabConfig: 'Options & YAML',
    tabInstall: 'Install / My HA',
    tabIngress: 'Ingress Preview',
    empty: 'No add-ons match your current filters.',
  },
  de: {
    title: 'FaserF Home Assistant App Store',
    subtitle: 'Interaktiver Katalog, Live-YAML-Konfigurator & Ingress-Vorschau',
    backHome: '← Übersicht',
    allDocs: 'Vollständige Docs',
    addRepo: 'Repository hinzufügen',
    searchPh: 'Add-ons, Slugs, Beschreibungen suchen…',
    allStages: 'Alle Status',
    stable: 'Stabil',
    experimental: 'Experimentell',
    allArch: 'Alle Architekturen',
    ingressOnly: 'Nur Ingress',
    sortName: 'Sortierung: Name',
    sortVersion: 'Sortierung: Version',
    sortFields: 'Sortierung: Optionen',
    totalApps: 'Aktive Add-ons',
    stableApps: 'Stabile Releases',
    ingressApps: 'Ingress Web-UI',
    arm64Apps: 'ARM64-fähig',
    configure: 'Konfigurieren',
    docs: 'Docs',
    install: 'Installieren',
    tabConfig: 'Optionen & YAML',
    tabInstall: 'Installieren / My HA',
    tabIngress: 'Ingress-Vorschau',
    empty: 'Keine Add-ons entsprechen den aktuellen Filtern.',
  },
};

const state = {
  catalog: null,
  lang: localStorage.getItem('faserf-lang') === 'de' ? 'de' : 'en',
  category: 'all',
  query: '',
  stage: 'all',
  arch: 'all',
  ingressOnly: false,
  sort: 'name',
  activeAddon: null,
  activeTab: 'config',
};

const $ = (sel) => document.querySelector(sel);

function notify(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(notify._t);
  notify._t = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function t(key) {
  return (I18N[state.lang] || I18N.en)[key] || key;
}

function resolveDocHref(addon) {
  const base = window.location.pathname.replace(/\/demo\/.*$/, '/');
  return `${base}${addon.docsPath}`;
}

function applyTheme(next, persist = true) {
  const root = document.documentElement;
  const mode = next === 'light' || next === 'dark' ? next : 'auto';
  const resolved =
    mode === 'auto'
      ? matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : mode;
  root.dataset.theme = resolved;
  root.dataset.faserfTheme = mode;
  if (persist) localStorage.setItem('faserf-theme', mode);
  const sel = $('#theme-select');
  if (sel) sel.value = mode;
}

function applyLang() {
  document.documentElement.lang = state.lang;
  localStorage.setItem('faserf-lang', state.lang);
  $('[data-i18n="title"]').textContent = t('title');
  $('[data-i18n="subtitle"]').textContent = t('subtitle');
  $('[data-i18n="backHome"]').textContent = t('backHome');
  $('[data-i18n="allDocs"]').textContent = t('allDocs');
  $('[data-i18n="addRepo"]').textContent = t('addRepo');
  $('#search-input').placeholder = t('searchPh');
  const trig = $('#lang-toggle');
  if (trig) trig.textContent = `${state.lang.toUpperCase()} ▾`;
  renderStats();
  renderCategories();
  renderGrid();
  if (state.activeAddon) renderDialogBody();
}

function renderStats() {
  const s = state.catalog?.stats;
  if (!s) return;
  $('#stats-row').innerHTML = [
    [s.total, t('totalApps')],
    [s.stable, t('stableApps')],
    [s.ingress, t('ingressApps')],
    [s.arm64, t('arm64Apps')],
  ]
    .map(
      ([v, l]) => `<div class="stat-card"><strong>${v}</strong><span>${escapeHtml(l)}</span></div>`
    )
    .join('');
}

function renderCategories() {
  const cats = state.catalog?.categories || [];
  $('#category-chips').innerHTML = cats
    .map((c) => {
      const label = state.lang === 'de' ? c.labelDe : c.labelEn;
      const pressed = state.category === c.id;
      return `<button type="button" class="chip" data-cat="${escapeHtml(c.id)}" aria-pressed="${pressed}">${escapeHtml(label)}</button>`;
    })
    .join('');
}

function getFilteredAddons() {
  const q = state.query.trim().toLowerCase();
  const list = (state.catalog?.addons || []).filter((a) => {
    if (state.category !== 'all' && a.category !== state.category) return false;
    if (state.stage !== 'all' && a.stage !== state.stage) return false;
    if (state.arch !== 'all' && !a.arch.includes(state.arch)) return false;
    if (state.ingressOnly && !a.ingress) return false;
    if (q) {
      const hay = `${a.name} ${a.slug} ${a.dir} ${a.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  list.sort((a, b) => {
    if (state.sort === 'fields') return (b.fields?.length || 0) - (a.fields?.length || 0);
    if (state.sort === 'version')
      return b.version.localeCompare(a.version, undefined, { numeric: true });
    return a.name.localeCompare(b.name);
  });
  return list;
}

function renderGrid() {
  const list = getFilteredAddons();
  $('#results-meta').textContent = `${list.length} / ${state.catalog?.addons?.length || 0} add-ons`;
  if (!list.length) {
    $('#addon-grid').innerHTML =
      `<div class="empty-state" style="grid-column:1/-1;">${escapeHtml(t('empty'))}</div>`;
    return;
  }
  $('#addon-grid').innerHTML = list
    .map((a) => {
      const initials = a.name.slice(0, 2).toUpperCase();
      const iconHtml = a.icon
        ? `<img class="addon-icon" src="${escapeHtml(a.icon)}" alt="" loading="lazy" width="48" height="48" />`
        : `<div class="addon-icon-fallback" aria-hidden="true">${escapeHtml(initials)}</div>`;
      const archBadges = a.arch.map((x) => `<span class="badge">${escapeHtml(x)}</span>`).join('');
      const stageClass = a.stage === 'stable' ? 'badge-ok' : 'badge-warn';
      return `<article class="card" data-addon-card="${escapeHtml(a.dir)}">
        <div class="card-head">${iconHtml}<div class="card-title-wrap"><h2 class="card-title">${escapeHtml(a.name)}</h2><div class="card-slug">${escapeHtml(a.slug)} · v${escapeHtml(a.version)}</div></div></div>
        <p class="card-desc">${escapeHtml(a.description)}</p>
        <div class="badges"><span class="badge ${stageClass}">${escapeHtml(a.stage)}</span>${a.ingress ? '<span class="badge badge-accent">Ingress</span>' : ''}${archBadges}<span class="badge">${a.fields.length} opts</span></div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-open="${escapeHtml(a.dir)}" data-tab="config">${escapeHtml(t('configure'))}</button>
          ${a.ingress ? `<button type="button" class="btn btn-sm" data-open="${escapeHtml(a.dir)}" data-tab="ingress">Preview</button>` : ''}
          <a class="btn btn-sm" href="${escapeHtml(resolveDocHref(a))}">${escapeHtml(t('docs'))}</a>
        </div>
      </article>`;
    })
    .join('');
}

function renderInstallTab(container, addon) {
  const repo = state.catalog.repository;
  const myAddon = `https://my.home-assistant.io/redirect/supervisor_addon/?addon=605cee21_${encodeURIComponent(addon.slug)}`;
  const ports =
    Object.entries(addon.ports || {})
      .map(([k, v]) => `${k} → ${v ?? 'disabled'}`)
      .join(', ') || 'None';
  container.innerHTML = `<div class="install-grid">
    <div class="panel-box">
      <h3 style="margin:0 0 0.5rem;">1-Click Home Assistant Setup</h3>
      <p style="margin:0 0 0.75rem;color:var(--text-muted);font-size:0.86rem;">Add the repository once via My Home Assistant, then install <strong>${escapeHtml(addon.name)}</strong> directly from the Supervisor App Store.</p>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <a class="btn btn-primary" href="${escapeHtml(repo.myHaAddRepoUrl)}" target="_blank" rel="noopener noreferrer">Add Stable Repository</a>
        <a class="btn" href="${escapeHtml(myAddon)}" target="_blank" rel="noopener noreferrer">Open Add-on in My HA</a>
        <a class="btn" href="${escapeHtml(repo.myHaEdgeRepoUrl)}" target="_blank" rel="noopener noreferrer">Add Edge Channel</a>
      </div>
      <div class="copy-row"><code>${escapeHtml(repo.url)}</code><button type="button" class="btn btn-sm" id="copy-repo-btn">Copy URL</button></div>
    </div>
    <div class="panel-box">
      <h3 style="margin:0;">Runtime Metadata</h3>
      <div class="meta-kv">
        <div><span>Slug</span>${escapeHtml(addon.slug)}</div>
        <div><span>Version</span>v${escapeHtml(addon.version)}</div>
        <div><span>Stage</span>${escapeHtml(addon.stage)}</div>
        <div><span>Startup / Init</span>${escapeHtml(addon.startup)} / ${String(addon.init)}</div>
        <div><span>Architectures</span>${escapeHtml(addon.arch.join(', ') || '—')}</div>
        <div><span>Host Network</span>${String(addon.hostNetwork)}</div>
        <div><span>Ports</span>${escapeHtml(ports)}</div>
        <div><span>Mounts</span>${escapeHtml(addon.map.join(', ') || 'None')}</div>
      </div>
    </div>
  </div>`;
  container.querySelector('#copy-repo-btn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(repo.url).catch(() => null);
    notify('Repository URL copied');
  });
}

function renderDialogBody() {
  const addon = state.activeAddon;
  if (!addon) return;
  $('#dlg-title').textContent = addon.name;
  $('#dlg-sub').textContent = `${addon.slug} · v${addon.version} · ${addon.stage}`;
  document.querySelectorAll('.dlg-tab').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === state.activeTab));
  });
  const body = $('#dlg-body');
  if (state.activeTab === 'config') renderConfigurator(body, addon, state.lang, notify);
  else if (state.activeTab === 'install') renderInstallTab(body, addon);
  else renderIngressPreview(body, addon, state.lang, notify);
}

function openAddon(dirOrSlug, tab = 'config') {
  const needle = String(dirOrSlug || '').toLowerCase();
  const addon = state.catalog?.addons?.find(
    (a) => a.dir.toLowerCase() === needle || a.slug.toLowerCase() === needle
  );
  if (!addon) return;
  state.activeAddon = addon;
  state.activeTab = tab;
  renderDialogBody();
  const dlg = $('#addon-dialog');
  if (!dlg.open) dlg.showModal();
  const url = new URL(window.location.href);
  url.searchParams.set('addon', addon.slug);
  history.replaceState(null, '', url);
}

async function init() {
  const savedTheme = localStorage.getItem('faserf-theme') || 'auto';
  applyTheme(savedTheme, false);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if ((localStorage.getItem('faserf-theme') || 'auto') === 'auto') applyTheme('auto', false);
  });
  const res = await fetch('./addons-catalog.json');
  state.catalog = await res.json();
  applyLang();

  $('#search-input').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderGrid();
  });
  $('#stage-filter').addEventListener('change', (e) => {
    state.stage = e.target.value;
    renderGrid();
  });
  $('#arch-filter').addEventListener('change', (e) => {
    state.arch = e.target.value;
    renderGrid();
  });
  $('#sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderGrid();
  });
  $('#ingress-toggle').addEventListener('click', (e) => {
    state.ingressOnly = !state.ingressOnly;
    e.currentTarget.setAttribute('aria-pressed', String(state.ingressOnly));
    renderGrid();
  });
  $('#category-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderCategories();
    renderGrid();
  });
  $('#addon-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (btn) openAddon(btn.dataset.open, btn.dataset.tab || 'config');
  });
  $('#dlg-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.dlg-tab');
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    renderDialogBody();
  });
  $('#dlg-tabs').addEventListener('keydown', (e) => {
    const tabs = [...document.querySelectorAll('.dlg-tab')];
    const idx = tabs.indexOf(e.target);
    if (idx < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    state.activeTab = next.dataset.tab;
    renderDialogBody();
  });
  $('#dlg-close').addEventListener('click', () => $('#addon-dialog').close());
  $('#addon-dialog').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });
  $('#theme-select').addEventListener('change', (e) => applyTheme(e.target.value));
  const langMenu = $('#lang-menu');
  const langToggle = $('#lang-toggle');
  langToggle.addEventListener('click', () => {
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langToggle.setAttribute('aria-expanded', String(open));
  });
  langMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-set-lang]');
    if (!btn) return;
    state.lang = btn.dataset.setLang;
    langMenu.hidden = true;
    langToggle.setAttribute('aria-expanded', 'false');
    applyLang();
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.lang-wrap')) {
      langMenu.hidden = true;
      langToggle.setAttribute('aria-expanded', 'false');
    }
  });
  $('#open-repo-btn').addEventListener('click', () => {
    openAddon(state.catalog.addons[0].dir, 'install');
  });

  const deepAddon = new URLSearchParams(window.location.search).get('addon');
  if (deepAddon) openAddon(deepAddon, 'config');
}

init().catch((err) => {
  console.error('App Store init failed:', err);
  $('#addon-grid').innerHTML =
    `<div class="empty-state" style="grid-column:1/-1;">Failed to load addons-catalog.json</div>`;
});
