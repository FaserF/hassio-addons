// Legacy Dashboard Script Manifest (superseded at runtime by dashboard/*.js)
// src/routes/ui/index.js concatenates src/routes/ui/dashboard/*.js directly.
// The legacy dashboard.js monolith is split into cohesive parts under dashboard_parts/.
const LEGACY_DASHBOARD_PARTS = [
  'dashboard_parts/01_overview.js',
  'dashboard_parts/02_overview_renderers.js',
  'dashboard_parts/03_auto_responder.js',
  'dashboard_parts/04_system_sessions.js',
  'dashboard_parts/05_modals_updates.js',
  'dashboard_parts/06_mod_state_dirty.js',
  'dashboard_parts/07_mod_config_global.js',
  'dashboard_parts/08_mod_group_select_core.js',
  'dashboard_parts/09_mod_group_select_commands.js',
  'dashboard_parts/10_mod_group_select_panels.js',
  'dashboard_parts/11_mod_subtabs_and_saves.js',
  'dashboard_parts/12_mod_commands_actions.js',
  'dashboard_parts/13_mod_security_locks.js',
  'dashboard_parts/14_mod_security_test_modal.js',
  'dashboard_parts/15_mod_security_autotest.js',
  'dashboard_parts/16_mod_intelligence.js',
  'dashboard_parts/17_mod_federation.js',
  'dashboard_parts/18_telegram_core.js',
  'dashboard_parts/19_telegram_dropdowns.js',
  'dashboard_parts/20_telegram_mapping_modal.js',
  'dashboard_parts/21_telegram_tests.js',
  'dashboard_parts/99_exports.js',
];

if (typeof window !== 'undefined') {
  window.LEGACY_DASHBOARD_PARTS = LEGACY_DASHBOARD_PARTS;
  // Sequential browser loader fallback if dashboard.js is requested directly outside index.js.
  if (!window._legacyDashboardLoaded && typeof document !== 'undefined' && document.head) {
    window._legacyDashboardLoaded = true;
    const assetBase = typeof basePath !== 'undefined' ? basePath + 'ui-assets/' : 'ui-assets/';
    LEGACY_DASHBOARD_PARTS.reduce(
      (chain, part) =>
        chain.then(
          () =>
            new Promise((resolve) => {
              const script = document.createElement('script');
              script.src = assetBase + part;
              script.async = false;
              script.onload = resolve;
              script.onerror = resolve;
              document.head.appendChild(script);
            })
        ),
      Promise.resolve()
    );
  }
}
