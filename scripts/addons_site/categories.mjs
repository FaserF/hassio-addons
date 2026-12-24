/**
 * Deterministic category metadata & Ingress preview presets for FaserF Home Assistant Apps.
 */

export const CATEGORIES = [
  { id: 'all', labelEn: 'All Apps', labelDe: 'Alle Apps', icon: 'layers' },
  { id: 'ai', labelEn: 'AI & Automation', labelDe: 'KI & Automatisierung', icon: 'bot' },
  { id: 'media', labelEn: 'Media & Dashboards', labelDe: 'Medien & Dashboards', icon: 'tv' },
  { id: 'messaging', labelEn: 'Messaging & Sync', labelDe: 'Messaging & Sync', icon: 'mail' },
  { id: 'network', labelEn: 'Networking & Security', labelDe: 'Netzwerk & Sicherheit', icon: 'shield' },
  { id: 'web', labelEn: 'Web & Publishing', labelDe: 'Web & Publishing', icon: 'globe' },
  { id: 'devops', labelEn: 'DevOps & Gaming', labelDe: 'DevOps & Gaming', icon: 'server' },
];

export const ADDON_CATEGORY_MAP = {
  AegisBot: 'ai',
  'antigravity-headless': 'ai',
  paseo: 'ai',
  bash_script_executer: 'ai',
  'media-hub': 'media',
  'er-dashboard': 'media',
  dbf: 'media',
  bentopdf: 'media',
  'tt-rss': 'media',
  whatsapp: 'messaging',
  imapsync: 'messaging',
  EntraMirror: 'messaging',
  traderepublic: 'messaging',
  ShieldDNS: 'network',
  ShieldFile: 'network',
  openssl: 'network',
  'netboot-xyz': 'network',
  tado_aa: 'network',
  apache2: 'web',
  'apache2-minimal': 'web',
  'apache2-minimal-mariadb': 'web',
  nginx: 'web',
  'wiki.js': 'web',
  wordpress: 'web',
  komodo: 'devops',
  planka: 'devops',
  'homeassistant-test-instance': 'devops',
  'pterodactyl-panel': 'devops',
  'pterodactyl-wings': 'devops',
  switch_lan_play: 'devops',
  switch_lan_play_server: 'devops',
};

export const PREVIEW_PRESETS = {
  whatsapp: 'whatsapp',
  'media-hub': 'media-hub',
  'antigravity-headless': 'terminal',
  AegisBot: 'aegisbot',
  ShieldDNS: 'shielddns',
  ShieldFile: 'shieldfile',
  apache2: 'webserver',
  'apache2-minimal': 'webserver',
  'apache2-minimal-mariadb': 'webserver',
  nginx: 'webserver',
  'wiki.js': 'wiki',
  wordpress: 'wiki',
  dbf: 'dbf',
  bentopdf: 'bentopdf',
  'er-dashboard': 'dashboard',
  paseo: 'terminal',
  komodo: 'devops',
  planka: 'devops',
  'tt-rss': 'reader',
  'netboot-xyz': 'network',
  'pterodactyl-panel': 'devops',
  'pterodactyl-wings': 'devops',
  traderepublic: 'finance',
  EntraMirror: 'sync',
  'homeassistant-test-instance': 'ha-core',
};

export function getAddonCategory(dirName) {
  return ADDON_CATEGORY_MAP[dirName] || 'devops';
}

export function getPreviewPreset(dirName, hasIngress) {
  if (PREVIEW_PRESETS[dirName]) {
    return PREVIEW_PRESETS[dirName];
  }
  return hasIngress ? 'generic' : null;
}

export function getCategoryMeta(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}
