import fs from 'fs';
import path from 'path';

const STYLES_MAIN_IMPORTS = [
  "@import url('./styles/faserf-tokens.css');",
  "@import url('./styles/faserf-themes.css');",
  "@import url('./styles/faserf-base.css');",
];

const STYLES_MAIN_PARTS = [
  '01_tokens_sidebar.css',
  '02_chat_drawer.css',
  '03_mobile_responsive.css',
  '04_header_layout_cards.css',
  '05_dashboard_logs_buttons.css',
  '06_modals_toasts_chatlist.css',
  '07_chat_thread_composer.css',
  '08_chat_widgets_updates.css',
  '09_moderation_tables_cards.css',
  '10_controls_theme_overrides.css',
];

const STYLES_MODERATION_PARTS = [
  'moderation/01_hero_toggles.css',
  'moderation/02_forms_locks.css',
  'moderation/03_diagnostics.css',
];

function setNoCacheCssHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.type('text/css; charset=utf-8');
}

function readConcatenatedCss(stylesDir, partNames, prefixLines = []) {
  const parts = partNames.map((name) => fs.readFileSync(path.join(stylesDir, name), 'utf8'));
  return [...prefixLines, ...parts].join('\n\n');
}

/**
 * Registers Express routes that serve concatenated CSS bundles for styles.css and
 * styles/moderation.css in exact cascade order (so SW precaching and single-request
 * loading stay intact while source CSS remains split into modular partials).
 */
export function registerCssBundleRoutes(app, uiDir) {
  const stylesDir = path.join(uiDir, 'styles');

  app.get('/ui-assets/styles.css', (req, res) => {
    setNoCacheCssHeaders(res);
    res.send(readConcatenatedCss(stylesDir, STYLES_MAIN_PARTS, STYLES_MAIN_IMPORTS));
  });

  app.get('/ui-assets/styles/moderation.css', (req, res) => {
    setNoCacheCssHeaders(res);
    res.send(readConcatenatedCss(stylesDir, STYLES_MODERATION_PARTS));
  });
}
