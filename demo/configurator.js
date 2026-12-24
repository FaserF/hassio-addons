/**
 * Interactive Home Assistant Add-on YAML Options Configurator.
 * Renders typed controls from config.yaml schema + options, validates live, and emits copy-ready YAML.
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function validateField(field, value) {
  const s = field.schema || {};
  const isEmpty =
    value === '' ||
    value === null ||
    value === undefined ||
    (Array.isArray(value) && value.length === 0);

  if (isEmpty) {
    if (s.optional || s.type === 'bool' || s.type === 'array' || s.type === 'password') return null;
    if (field.defaultValue === '' || field.defaultValue === null) return null;
    return 'Required field';
  }
  if (s.type === 'int') {
    const n = Number(value);
    if (!Number.isInteger(n)) return 'Must be an integer';
    if (s.min !== null && s.min !== undefined && n < s.min) return `Must be >= ${s.min}`;
    if (s.max !== null && s.max !== undefined && n > s.max) return `Must be <= ${s.max}`;
  }
  if (s.type === 'port') {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 65535) return 'Port must be 1–65535';
  }
  if (s.type === 'enum' && Array.isArray(s.choices) && !s.choices.includes(String(value))) {
    return `Must be one of: ${s.choices.join(', ')}`;
  }
  if (s.type === 'url' && !/^https?:\/\/\S+$/i.test(String(value))) {
    return 'Must start with http:// or https://';
  }
  if (s.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
    return 'Enter a valid email address';
  }
  return null;
}

function formatYamlScalar(val) {
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  const s = String(val ?? '');
  if (s === '') return '""';
  if (
    /^[a-zA-Z0-9._/@-]+$/.test(s) &&
    !['true', 'false', 'null', 'yes', 'no'].includes(s.toLowerCase())
  ) {
    return s;
  }
  return JSON.stringify(s);
}

export function serializeOptionsYaml(fields, values) {
  if (!fields.length) return '# No configurable options exposed by config.yaml\n{}';
  const lines = [];
  for (const field of fields) {
    const val = values[field.key];
    if (field.schema.type === 'array') {
      const arr = Array.isArray(val) ? val : [];
      if (arr.length === 0) {
        lines.push(`${field.key}: []`);
      } else {
        lines.push(`${field.key}:`);
        for (const item of arr) lines.push(`  - ${formatYamlScalar(item)}`);
      }
    } else if (field.schema.type === 'bool') {
      lines.push(`${field.key}: ${val ? 'true' : 'false'}`);
    } else if (field.schema.type === 'int' || field.schema.type === 'port') {
      if (val === '' || val === null || val === undefined) {
        lines.push(`${field.key}: null`);
      } else {
        lines.push(`${field.key}: ${Number(val)}`);
      }
    } else {
      lines.push(`${field.key}: ${formatYamlScalar(val)}`);
    }
  }
  return lines.join('\n');
}

export function renderConfigurator(container, addon, lang, onNotify) {
  const fields = addon.fields || [];
  if (!fields.length) {
    container.innerHTML = `<div class="empty-state"><strong>${lang === 'de' ? 'Keine Optionen erforderlich' : 'Zero-configuration add-on'}</strong><p>${lang === 'de' ? 'Dieses Add-on läuft direkt mit seinen Standardwerten.' : 'This add-on exposes no user-editable options in config.yaml.'}</p></div>`;
    return;
  }

  const state = {};
  for (const f of fields) {
    state[f.key] = Array.isArray(f.defaultValue) ? [...f.defaultValue] : f.defaultValue;
  }

  const fieldsHtml = fields
    .map((f) => {
      const label = lang === 'de' ? f.labelDe : f.labelEn;
      const desc = lang === 'de' ? f.descDe : f.descEn;
      const val = state[f.key];
      const inputId = `cfg-input-${f.key.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      let inputHtml = '';
      if (f.schema.type === 'bool') {
        inputHtml = `<label for="${inputId}" style="display:flex;align-items:center;gap:0.5rem;font-size:0.84rem;cursor:pointer;"><input id="${inputId}" type="checkbox" data-key="${escapeHtml(f.key)}" ${val ? 'checked' : ''} /><span>${escapeHtml(label)} — ${val ? 'enabled (true)' : 'disabled (false)'}</span></label>`;
      } else if (f.schema.type === 'enum') {
        const opts = (f.schema.choices || [])
          .map(
            (c) =>
              `<option value="${escapeHtml(c)}" ${String(val) === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
          )
          .join('');
        inputHtml = `<select id="${inputId}" class="field-input" data-key="${escapeHtml(f.key)}" aria-label="${escapeHtml(label)}">${opts}</select>`;
      } else if (f.schema.type === 'int' || f.schema.type === 'port') {
        const minAttr = f.schema.type === 'port' ? '1' : (f.schema.min ?? '');
        const maxAttr = f.schema.type === 'port' ? '65535' : (f.schema.max ?? '');
        inputHtml = `<input id="${inputId}" class="field-input" type="number" step="1" ${minAttr !== '' ? `min="${minAttr}"` : ''} ${maxAttr !== '' ? `max="${maxAttr}"` : ''} data-key="${escapeHtml(f.key)}" value="${escapeHtml(val ?? '')}" />`;
      } else if (f.schema.type === 'array') {
        inputHtml = `<textarea id="${inputId}" class="field-input" rows="2" placeholder="One entry per line" data-key="${escapeHtml(f.key)}" data-array="1">${escapeHtml((Array.isArray(val) ? val : []).join('\n'))}</textarea>`;
      } else if (f.schema.type === 'password') {
        inputHtml = `<input id="${inputId}" class="field-input" type="password" autocomplete="new-password" placeholder="Optional secret value" data-key="${escapeHtml(f.key)}" value="${escapeHtml(val ?? '')}" />`;
      } else {
        const t = f.schema.type === 'url' ? 'url' : f.schema.type === 'email' ? 'email' : 'text';
        inputHtml = `<input id="${inputId}" class="field-input" type="${t}" data-key="${escapeHtml(f.key)}" value="${escapeHtml(val ?? '')}" />`;
      }
      const headingHtml =
        f.schema.type === 'bool'
          ? `<span class="field-label">${escapeHtml(label)}</span>`
          : `<label class="field-label" for="${inputId}">${escapeHtml(label)}</label>`;
      return `<div class="field-card" data-field-card="${escapeHtml(f.key)}">
        <div class="field-top">${headingHtml}<span class="field-type">${escapeHtml(f.schema.raw)}</span></div>
        ${desc ? `<p class="field-desc">${escapeHtml(desc)}</p>` : ''}
        ${inputHtml}
        <div class="field-error" data-error="${escapeHtml(f.key)}" hidden></div>
      </div>`;
    })
    .join('');

  container.innerHTML = `<div class="cfg-layout">
    <div class="field-list">${fieldsHtml}</div>
    <div class="yaml-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
        <strong style="font-size:0.88rem;">${lang === 'de' ? 'YAML-Konfiguration' : 'Generated YAML'}</strong>
        <span id="cfg-valid-badge" class="badge badge-ok">${lang === 'de' ? 'Gültig' : 'Valid'}</span>
      </div>
      <div style="display:flex;gap:0.45rem;margin-top:0.55rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" id="cfg-copy-btn">${lang === 'de' ? 'YAML kopieren' : 'Copy YAML'}</button>
        <button type="button" class="btn btn-sm" id="cfg-reset-btn">${lang === 'de' ? 'Standardwerte' : 'Reset Defaults'}</button>
      </div>
      <pre class="yaml-pre" id="cfg-yaml-out" tabindex="0" aria-label="Generated YAML output"></pre>
    </div>
  </div>`;

  const yamlOut = container.querySelector('#cfg-yaml-out');
  const validBadge = container.querySelector('#cfg-valid-badge');

  function refresh() {
    let invalidCount = 0;
    for (const f of fields) {
      const err = validateField(f, state[f.key]);
      const card = container.querySelector(`[data-field-card="${CSS.escape(f.key)}"]`);
      const errEl = container.querySelector(`[data-error="${CSS.escape(f.key)}"]`);
      if (card) card.classList.toggle('invalid', Boolean(err));
      if (errEl) {
        errEl.textContent = err || '';
        errEl.hidden = !err;
      }
      if (err) invalidCount += 1;
    }
    validBadge.className = invalidCount ? 'badge badge-warn' : 'badge badge-ok';
    validBadge.textContent = invalidCount
      ? `${invalidCount} ${lang === 'de' ? 'Hinweis(e)' : 'issue(s)'}`
      : lang === 'de'
        ? 'Gültig'
        : 'Valid';
    yamlOut.textContent = serializeOptionsYaml(fields, state);
  }

  container.addEventListener('input', (ev) => {
    const el = ev.target;
    const key = el?.dataset?.key;
    if (!key) return;
    if (el.type === 'checkbox') {
      state[key] = el.checked;
      const span = el.parentElement?.querySelector('span');
      const fMeta = fields.find((x) => x.key === key);
      const lbl = fMeta ? (lang === 'de' ? fMeta.labelDe : fMeta.labelEn) : key;
      if (span) span.textContent = `${lbl} — ${el.checked ? 'enabled (true)' : 'disabled (false)'}`;
    } else if (el.dataset.array === '1') {
      state[key] = el.value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (el.type === 'number') {
      state[key] = el.value === '' ? '' : Number(el.value);
    } else {
      state[key] = el.value;
    }
    refresh();
  });

  container.querySelector('#cfg-copy-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(yamlOut.textContent);
      onNotify?.(lang === 'de' ? 'YAML kopiert' : 'YAML copied to clipboard');
    } catch {
      onNotify?.(lang === 'de' ? 'Kopieren fehlgeschlagen' : 'Clipboard copy unavailable');
    }
  });

  container.querySelector('#cfg-reset-btn').addEventListener('click', () => {
    for (const f of fields) {
      state[f.key] = Array.isArray(f.defaultValue) ? [...f.defaultValue] : f.defaultValue;
    }
    renderConfigurator(container, addon, lang, onNotify);
    onNotify?.(lang === 'de' ? 'Standardwerte geladen' : 'Reset to config.yaml defaults');
  });

  refresh();
}
