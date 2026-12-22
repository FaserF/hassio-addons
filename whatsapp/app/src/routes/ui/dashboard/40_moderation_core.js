// Moderation Core (Store, Group Selector, Rules, Greetings, Captcha, Warns, Commands)

let modStoreCache = null;
let currentModGroup = '';
let currentModSubTab = 'core';
let builtinCommandsCache = [];

// ── Dirty / Unsaved-Changes Tracking ─────────────────────────────────────────
const _dirty = {
  isDirty: false,
  panelId: null, // e.g. 'rules', 'greetings', …
  panelLabel: null, // human-readable label shown in the modal
  saveFn: null, // async function to call when user picks "Save & Switch"
  onProceed: null, // callback executed after save OR discard
};

// Snapshot of all tracked field values taken when a group is loaded or saved.
// Used to detect changes without relying on fragile event delegation.
let _formSnapshot = null;

const SUB_PANEL_LABELS = {
  rules: 'Rules',
  greetings: 'Greetings & Captcha',
  warnings: 'Warnings',
  locks: 'Locks',
  blacklist: 'Blacklist',
  filters: 'Filters',
  antispam: 'Anti-Spam',
  federation: 'Federation',
  ai: 'Gemini AI',
  commands: 'Commands',
  migration: 'Import/Export',
};

const SAVE_FN_MAP = {
  rules: () => saveGroupRules(),
  greetings: () => saveGroupGreetings(),
  warnings: () => saveGroupWarnings(),
  locks: () => saveGroupLocks(),
  blacklist: () => saveGroupBlacklist(),
  filters: () => saveGroupFilters(),
  antispam: () => saveGroupAntispam(),
  federation: () => saveGroupFederation(),
  ai: () => saveGroupAiConfig(),
  commands: () => saveGroupCommands(),
};

// IDs of all fields we track for changes (inputs, selects, textareas).
const TRACKED_FIELD_IDS = [
  'mod-rules-text',
  'mod-rules-show-on-join',
  'mod-welcome-enabled',
  'mod-welcome-msg',
  'mod-welcome-target',
  'mod-goodbye-enabled',
  'mod-goodbye-msg',
  'mod-goodbye-target',
  'mod-captcha-enabled',
  'mod-captcha-mode',
  'mod-captcha-timeout',
  'mod-max-warns',
  'mod-warn-action',
  'mod-lock-image',
  'mod-lock-video',
  'mod-lock-audio',
  'mod-lock-document',
  'mod-lock-sticker',
  'mod-lock-url',
  'mod-lock-invite',
  'mod-lock-poll',
  'mod-lock-contact',
  'mod-lock-location',
  'mod-lock-forwarded',
  'mod-lock-rtl',
  'mod-blacklist-mode',
  'mod-flood-enabled',
  'mod-flood-max',
  'mod-flood-win',
  'mod-antiraid-enabled',
  'mod-antiraid-max',
  'mod-antiraid-win',
  'mod-antispam-links-enabled',
  'mod-antispam-bot-enabled',
  'mod-notify-deleted-action',
  'mod-notify-bypassed-actions',
  'mod-ai-provider',
  'mod-ai-enabled',
  'mod-ai-faq',
  'mod-ai-sentiment',
  'mod-ai-prompt',
  'mod-ai-key',
  'mod-stt-enabled',
  'mod-trans-lang',
  'mod-trans-mode',
  'mod-fed-select',
  'mod-cmds-enabled',
  'mod-cmds-multi-enabled',
  'mod-cmds-prefixless-private-enabled',
  'mod-cmds-prefix',
  'mod-cmds-mute-action',
];

/** Capture current values of all tracked fields into a snapshot. */
function _captureSnapshot() {
  const snap = {};
  for (const id of TRACKED_FIELD_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    snap[id] = el.type === 'checkbox' ? el.checked : el.value;
  }
  _formSnapshot = snap;
}

/** Compare current field values to snapshot. Returns true if anything changed. */
function _isSnapshotDirty() {
  if (!_formSnapshot) return false;
  for (const id of TRACKED_FIELD_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const current = el.type === 'checkbox' ? el.checked : el.value;
    if (current !== _formSnapshot[id]) return true;
  }
  return false;
}

/** Find which sub-panel contains the first changed field. */
function _getDirtyPanel() {
  if (!_formSnapshot) return null;
  for (const id of TRACKED_FIELD_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const current = el.type === 'checkbox' ? el.checked : el.value;
    if (current !== _formSnapshot[id]) {
      const panel = el.closest('.mod-subpanel');
      if (panel) return panel.id.replace('mod-subpanel-', '');
    }
  }
  return null;
}

/** Call this whenever a tracked input changes. */
function markDirty(panelId) {
  _dirty.isDirty = true;
  _dirty.panelId = panelId;
  _dirty.panelLabel = SUB_PANEL_LABELS[panelId] || panelId;
  _dirty.saveFn = SAVE_FN_MAP[panelId] || null;
  _updateDirtyIndicator(panelId);
}

/** Call this after a successful save or discard to clear dirty state. */
function markClean() {
  _dirty.isDirty = false;
  _dirty.panelId = null;
  _dirty.panelLabel = null;
  _dirty.saveFn = null;
  _dirty.onProceed = null;
  _captureSnapshot();
  document.querySelectorAll('.mod-pill.dirty').forEach((b) => b.classList.remove('dirty'));
}

function _updateDirtyIndicator(panelId) {
  document.querySelectorAll('.mod-pill.dirty').forEach((b) => b.classList.remove('dirty'));
  const pill = document.querySelector(`.mod-pill[data-subtab="${panelId}"]`);
  if (pill) pill.classList.add('dirty');
}

/**
 * Check dirty state before switching. Uses snapshot comparison as the
 * primary check (reliable across all browsers) and falls back to the
 * _dirty.isDirty flag for non-field changes (e.g. added filter rows).
 */
function _guardDirty(proceedFn) {
  // First, do a snapshot comparison to catch any field edits
  if (_isSnapshotDirty()) {
    const panelId = _getDirtyPanel() || _dirty.panelId || 'settings';
    _dirty.isDirty = true;
    _dirty.panelId = panelId;
    _dirty.panelLabel = SUB_PANEL_LABELS[panelId] || panelId;
    _dirty.saveFn = SAVE_FN_MAP[panelId] || null;
    _updateDirtyIndicator(panelId);
  }

  if (!_dirty.isDirty) return true; // no changes – proceed

  _dirty.onProceed = proceedFn;
  const modal = document.getElementById('unsaved-changes-modal');
  const nameEl = document.getElementById('unsaved-panel-name');
  if (nameEl)
    nameEl.textContent =
      _dirty.panelLabel || (window.t ? window.t('moderation.this_section') : 'this section');
  if (modal) modal.classList.add('show');
  return false;
}

function _closeUnsavedModal() {
  const modal = document.getElementById('unsaved-changes-modal');
  if (modal) modal.classList.remove('show');
}

// Called by modal button "Stay"
function unsavedModalCancel() {
  _dirty.onProceed = null;
  _closeUnsavedModal();
}

// Called by modal button "Discard"
function unsavedModalDiscard() {
  const proceed = _dirty.onProceed;
  // Revert UI fields back to the last saved snapshot values
  if (_formSnapshot) {
    for (const id of TRACKED_FIELD_IDS) {
      const el = document.getElementById(id);
      if (!el || _formSnapshot[id] === undefined) continue;
      if (el.type === 'checkbox') {
        el.checked = Boolean(_formSnapshot[id]);
      } else {
        el.value = _formSnapshot[id];
      }
    }
  }
  markClean();
  _closeUnsavedModal();
  if (proceed) proceed();
}

// Called by modal button "Save & Switch"
async function unsavedModalSaveAndSwitch() {
  const proceed = _dirty.onProceed;
  const saveFn = _dirty.saveFn;
  _closeUnsavedModal();
  if (saveFn) {
    try {
      await saveFn();
    } catch (e) {
      console.error('Auto-save failed', e);
    }
  }
  markClean();
  if (proceed) proceed();
}
