/**
 * Canonical typed catalog of Virtual Sub-Apps (25 core/Hermes + 3 plugin sub-apps).
 * Parity-checked against `contracts/virtual-subapps.v1.json` by `subapp-engine.test.ts`.
 */

export type VirtualSubAppCategory =
  | "CORE"
  | "HERMES_ASSISTANT"
  | "HERMES_FLEET"
  | "HERMES_KNOWLEDGE"
  | "HERMES_LIFESTYLE"
  | "HERMES_WEB"
  | "PLUGIN";

export interface VirtualSubAppShortcutSpec {
  id: string;
  label: string;
  deepLinkUri: string;
}

export interface VirtualSubAppNotificationSpec {
  channelId: string;
  groupId: string;
  importance: "low" | "default" | "high";
  supportsLiveUpdates: boolean;
  supportsBubbles: boolean;
  supportsBadge: boolean;
}

export interface VirtualSubAppSpec {
  id: string;
  virtualPackage: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: VirtualSubAppCategory;
  iconKey: string;
  accentColorHex: string;
  backgroundColorHex: string;
  pwaSubdomainSlug: string;
  webRoute: string;
  webTab: string | null;
  hasSystemAlias: boolean;
  supportsPhone: boolean;
  supportsTv: boolean;
  supportsOffline: boolean;
  notificationChannel: VirtualSubAppNotificationSpec;
  shortcuts: VirtualSubAppShortcutSpec[];
  shareTargetMimeTypes: string[];
}

const nc = (
  id: string,
  groupId: string,
  importance: "low" | "default" | "high" = "default",
  supportsLiveUpdates = false,
  supportsBubbles = false,
  supportsBadge = true,
): VirtualSubAppNotificationSpec => ({
  channelId: `vapp_${id}`,
  groupId,
  importance,
  supportsLiveUpdates,
  supportsBubbles,
  supportsBadge,
});

const sc = (id: string, label: string, deepLinkUri: string): VirtualSubAppShortcutSpec => ({
  id,
  label,
  deepLinkUri,
});

export const VIRTUAL_SUBAPP_APPS: readonly VirtualSubAppSpec[] = [
  {
    id: "settings", virtualPackage: "de.faserf.virtual.settings", title: "Settings", shortTitle: "Settings",
    subtitle: "Unified Pixel & Google TV preferences", category: "CORE", iconKey: "settings",
    accentColorHex: "#334155", backgroundColorHex: "#0A0F1A", pwaSubdomainSlug: "settings",
    webRoute: "settings", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("settings", "group_vapp_core", "low"),
    shortcuts: [sc("settings_display", "Display & Theme", "faserf-app://settings?section=appearance"), sc("settings_servers", "Servers & Sync", "faserf-app://settings?section=servers")],
    shareTargetMimeTypes: [],
  },
  {
    id: "tv_remote", virtualPackage: "de.faserf.virtual.tvremote", title: "Remote", shortTitle: "Remote",
    subtitle: "D-Pad, apps, files & debloat", category: "CORE", iconKey: "tv_remote",
    accentColorHex: "#0891B2", backgroundColorHex: "#06151C", pwaSubdomainSlug: "remote",
    webRoute: "smarthome", webTab: "remote", hasSystemAlias: true, supportsPhone: true, supportsTv: false, supportsOffline: true,
    notificationChannel: nc("tv_remote", "group_vapp_core", "low", false, false, false),
    shortcuts: [sc("remote_dpad", "D-Pad", "faserf-app://tv_remote"), sc("remote_apps", "TV Apps", "faserf-app://tv_remote?tab=apps")],
    shareTargetMimeTypes: [],
  },
  {
    id: "media", virtualPackage: "de.faserf.virtual.media", title: "Media", shortTitle: "Media",
    subtitle: "Movies, series, YouTube, Live TV & downloads", category: "CORE", iconKey: "media",
    accentColorHex: "#4F46E5", backgroundColorHex: "#0C0A1F", pwaSubdomainSlug: "media",
    webRoute: "media", webTab: "discover", hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("media", "group_vapp_core", "default", true, false, true),
    shortcuts: [sc("media_cinema", "Cinema", "faserf-app://media?tab=cinema"), sc("media_video", "Videos", "faserf-app://media?tab=video"), sc("media_live", "Live TV", "faserf-app://media?tab=live_offline")],
    shareTargetMimeTypes: ["text/plain", "video/*"],
  },
  {
    id: "music", virtualPackage: "de.faserf.virtual.music", title: "Music", shortTitle: "Music",
    subtitle: "Music libraries, radio, queue & synced lyrics", category: "CORE", iconKey: "music",
    accentColorHex: "#059669", backgroundColorHex: "#051912", pwaSubdomainSlug: "music",
    webRoute: "media", webTab: "library", hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("music", "group_vapp_core", "low", true, false, true),
    shortcuts: [sc("music_radio", "Live Radio", "faserf-app://music?tab=radio"), sc("music_library", "Library", "faserf-app://music?tab=library")],
    shareTargetMimeTypes: ["text/plain", "audio/*"],
  },
  {
    id: "shorts", virtualPackage: "de.faserf.virtual.shorts", title: "Shorts", shortTitle: "Shorts",
    subtitle: "YouTube Shorts, Reels & TikTok with focus limits", category: "CORE", iconKey: "shorts",
    accentColorHex: "#E11D48", backgroundColorHex: "#1A050B", pwaSubdomainSlug: "shorts",
    webRoute: "media", webTab: "video", hasSystemAlias: true, supportsPhone: true, supportsTv: false, supportsOffline: false,
    notificationChannel: nc("shorts", "group_vapp_core", "default"),
    shortcuts: [sc("shorts_feed", "Open Feed", "faserf-app://shorts")],
    shareTargetMimeTypes: ["text/plain"],
  },
  {
    id: "hermes", virtualPackage: "de.faserf.virtual.hermes", title: "Hermes", shortTitle: "Hermes",
    subtitle: "AI agent hub & connected domain apps", category: "CORE", iconKey: "hermes",
    accentColorHex: "#2563EB", backgroundColorHex: "#081226", pwaSubdomainSlug: "hermes",
    webRoute: "hermes", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("hermes", "group_vapp_core", "high", false, true, true),
    shortcuts: [sc("hermes_chat", "New Chat", "faserf-app://chats"), sc("hermes_monitor", "Monitor", "faserf-app://monitor")],
    shareTargetMimeTypes: ["text/plain", "image/*", "*/*"],
  },
  {
    id: "agents", virtualPackage: "de.faserf.virtual.hermes.agy", title: "Agents", shortTitle: "Agents",
    subtitle: "Antigravity fleet, chat, quota & Android node", category: "CORE", iconKey: "agents",
    accentColorHex: "#7C3AED", backgroundColorHex: "#100B1F", pwaSubdomainSlug: "agents",
    webRoute: "antigravity", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("agents", "group_vapp_core", "default"),
    shortcuts: [sc("agents_fleet", "Fleet Status", "faserf-app://agents")],
    shareTargetMimeTypes: [],
  },
  {
    id: "integrations", virtualPackage: "de.faserf.virtual.integrations", title: "Plugins", shortTitle: "Plugins",
    subtitle: "Connected servers, plugins & extensions", category: "CORE", iconKey: "integrations",
    accentColorHex: "#0D9488", backgroundColorHex: "#051917", pwaSubdomainSlug: "plugins",
    webRoute: "plugins", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("integrations", "group_vapp_core", "low"),
    shortcuts: [sc("plugins_sync", "Sync Plugins", "faserf-app://integrations")],
    shareTargetMimeTypes: [],
  },
  {
    id: "updates", virtualPackage: "de.faserf.virtual.updates", title: "Updates", shortTitle: "Updates",
    subtitle: "App updates, release notes & channel manager", category: "CORE", iconKey: "updates",
    accentColorHex: "#16A34A", backgroundColorHex: "#06190D", pwaSubdomainSlug: "updates",
    webRoute: "settings", webTab: "updates", hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("updates", "group_vapp_core", "default", true, false, true),
    shortcuts: [sc("updates_check", "Check Updates", "faserf-app://updates")],
    shareTargetMimeTypes: [],
  },
  {
    id: "store", virtualPackage: "de.faserf.virtual.store", title: "Store", shortTitle: "Store",
    subtitle: "F-Droid, GitHub Releases, Play Market & WinGet apps", category: "CORE", iconKey: "store",
    accentColorHex: "#1D4ED8", backgroundColorHex: "#081024", pwaSubdomainSlug: "store",
    webRoute: "apps", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("store", "group_vapp_core", "default"),
    shortcuts: [sc("store_apps", "Browse Apps", "faserf-app://store")],
    shareTargetMimeTypes: [],
  },
  {
    id: "messaging_hub", virtualPackage: "de.faserf.virtual.messaginghub", title: "Messages", shortTitle: "Messages",
    subtitle: "Unified inbox across WhatsApp, Telegram & Signal", category: "CORE", iconKey: "messaging_hub",
    accentColorHex: "#0284C7", backgroundColorHex: "#051520", pwaSubdomainSlug: "messages",
    webRoute: "comms", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("messaging_hub", "group_vapp_core", "high", false, true, true),
    shortcuts: [sc("msg_inbox", "Inbox", "faserf-app://messaging-hub")],
    shareTargetMimeTypes: ["text/plain", "image/*"],
  },
  {
    id: "google_home", virtualPackage: "de.faserf.virtual.googlehome", title: "Google Home", shortTitle: "Home",
    subtitle: "Smart home rooms, devices & Gemini assistant", category: "CORE", iconKey: "google_home",
    accentColorHex: "#0EA5E9", backgroundColorHex: "#061621", pwaSubdomainSlug: "home",
    webRoute: "smarthome", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("google_home", "group_vapp_core", "default"),
    shortcuts: [sc("gh_rooms", "Rooms", "faserf-app://google-home")],
    shareTargetMimeTypes: [],
  },
  {
    id: "virtual_android", virtualPackage: "de.faserf.virtual.android", title: "Cloud Phone", shortTitle: "Cloud Phone",
    subtitle: "Remote cloud Android screen, apps & notifications", category: "CORE", iconKey: "virtual_android",
    accentColorHex: "#3B82F6", backgroundColorHex: "#091326", pwaSubdomainSlug: "cloudphone",
    webRoute: "apps", webTab: "cloud", hasSystemAlias: true, supportsPhone: true, supportsTv: false, supportsOffline: false,
    notificationChannel: nc("virtual_android", "group_vapp_core", "default"),
    shortcuts: [sc("va_screen", "Open Screen", "faserf-app://virtual-android")],
    shareTargetMimeTypes: [],
  },
  {
    id: "chats", virtualPackage: "de.faserf.virtual.hermes.chats", title: "Chats", shortTitle: "Chats",
    subtitle: "Main & specialist threads synced with Telegram", category: "HERMES_ASSISTANT", iconKey: "chats",
    accentColorHex: "#2563EB", backgroundColorHex: "#081226", pwaSubdomainSlug: "chats",
    webRoute: "hermes", webTab: "chats", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("chats", "group_vapp_hermes", "high", false, true, true),
    shortcuts: [sc("chats_new", "New Thread", "faserf-app://chats")],
    shareTargetMimeTypes: ["text/plain"],
  },
  {
    id: "monitor", virtualPackage: "de.faserf.virtual.hermes.monitor", title: "Monitor", shortTitle: "Monitor",
    subtitle: "Live services, stacks, schedules & health", category: "HERMES_FLEET", iconKey: "monitor",
    accentColorHex: "#0891B2", backgroundColorHex: "#06151C", pwaSubdomainSlug: "monitor",
    webRoute: "hermes", webTab: "monitor", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("monitor", "group_vapp_hermes", "default", true, false, true),
    shortcuts: [sc("monitor_health", "Health", "faserf-app://monitor")],
    shareTargetMimeTypes: [],
  },
  {
    id: "automations", virtualPackage: "de.faserf.virtual.hermes.automations", title: "Routines", shortTitle: "Routines",
    subtitle: "Scenes, routines & cross-device schedules", category: "HERMES_FLEET", iconKey: "automations",
    accentColorHex: "#D97706", backgroundColorHex: "#1C1205", pwaSubdomainSlug: "routines",
    webRoute: "routines", webTab: null, hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("automations", "group_vapp_hermes", "default"),
    shortcuts: [sc("routines_studio", "Routine Studio", "faserf-app://routines")],
    shareTargetMimeTypes: [],
  },
  {
    id: "news", virtualPackage: "de.faserf.virtual.hermes.news", title: "News", shortTitle: "News",
    subtitle: "Personalized feed, Reader & daily briefing", category: "HERMES_KNOWLEDGE", iconKey: "news",
    accentColorHex: "#6366F1", backgroundColorHex: "#0E0F24", pwaSubdomainSlug: "news",
    webRoute: "hermes", webTab: "news", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("news", "group_vapp_hermes", "low"),
    shortcuts: [sc("news_brief", "Daily Briefing", "faserf-app://news")],
    shareTargetMimeTypes: [],
  },
  {
    id: "coding_fleet", virtualPackage: "de.faserf.virtual.hermes.coding", title: "Coding", shortTitle: "Coding",
    subtitle: "Remote coding sessions, PRs & checks", category: "HERMES_FLEET", iconKey: "coding_fleet",
    accentColorHex: "#9333EA", backgroundColorHex: "#150924", pwaSubdomainSlug: "coding",
    webRoute: "antigravity", webTab: "coding", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("coding_fleet", "group_vapp_hermes", "default", true, false, true),
    shortcuts: [sc("coding_sessions", "Sessions", "faserf-app://coding_fleet")],
    shareTargetMimeTypes: [],
  },
  {
    id: "team_agora", virtualPackage: "de.faserf.virtual.hermes.agora", title: "Agora", shortTitle: "Agora",
    subtitle: "Specialists, Council threads & Kanban tasks", category: "HERMES_ASSISTANT", iconKey: "team_agora",
    accentColorHex: "#4338CA", backgroundColorHex: "#0C0A24", pwaSubdomainSlug: "agora",
    webRoute: "antigravity", webTab: "agora", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("team_agora", "group_vapp_hermes", "default"),
    shortcuts: [sc("agora_board", "Council Board", "faserf-app://team_agora")],
    shareTargetMimeTypes: [],
  },
  {
    id: "knowledge_memory", virtualPackage: "de.faserf.virtual.hermes.memory", title: "Memory", shortTitle: "Memory",
    subtitle: "Hybrid RAG search, notes & action receipts", category: "HERMES_KNOWLEDGE", iconKey: "knowledge_memory",
    accentColorHex: "#0F766E", backgroundColorHex: "#051917", pwaSubdomainSlug: "memory",
    webRoute: "hermes", webTab: "memory", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("knowledge_memory", "group_vapp_hermes", "low"),
    shortcuts: [sc("memory_search", "Search Memory", "faserf-app://knowledge_memory")],
    shareTargetMimeTypes: [],
  },
  {
    id: "finance", virtualPackage: "de.faserf.virtual.hermes.finance", title: "Finance", shortTitle: "Finance",
    subtitle: "Portfolio X-Ray, cashflow & savings analytics", category: "HERMES_LIFESTYLE", iconKey: "finance",
    accentColorHex: "#15803D", backgroundColorHex: "#061A0D", pwaSubdomainSlug: "finance",
    webRoute: "hermes", webTab: "finance", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: false,
    notificationChannel: nc("finance", "group_vapp_hermes", "default"),
    shortcuts: [sc("finance_overview", "Overview", "faserf-app://finance")],
    shareTargetMimeTypes: [],
  },
  {
    id: "omnidesk", virtualPackage: "de.faserf.virtual.hermes.omnidesk", title: "OmniDesk", shortTitle: "OmniDesk",
    subtitle: "8000 Hz keyboard, Desk Glow & Ambilight", category: "HERMES_FLEET", iconKey: "omnidesk",
    accentColorHex: "#06B6D4", backgroundColorHex: "#05191F", pwaSubdomainSlug: "omnidesk",
    webRoute: "hermes", webTab: "omnidesk", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("omnidesk", "group_vapp_hermes", "low", false, false, false),
    shortcuts: [sc("omnidesk_glow", "Desk Glow", "faserf-app://omnidesk")],
    shareTargetMimeTypes: [],
  },
  {
    id: "pwa_host", virtualPackage: "de.faserf.virtual.hermes.pwa", title: "Web Apps", shortTitle: "Web Apps",
    subtitle: "Self-hosted web panels & pinned shortcuts", category: "HERMES_WEB", iconKey: "pwa_host",
    accentColorHex: "#475569", backgroundColorHex: "#0B1018", pwaSubdomainSlug: "webapps",
    webRoute: "apps", webTab: "pwa", hasSystemAlias: false, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("pwa_host", "group_vapp_hermes", "low"),
    shortcuts: [sc("pwa_manager", "Manage Web Apps", "faserf-app://pwa_host")],
    shareTargetMimeTypes: [],
  },
  {
    id: "nexscore", virtualPackage: "de.faserf.virtual.nexscore", title: "NexScore", shortTitle: "NexScore",
    subtitle: "Games, couch boards, party decks, discovery & career", category: "CORE", iconKey: "nexscore",
    accentColorHex: "#7C3AED", backgroundColorHex: "#051A0E", pwaSubdomainSlug: "nexscore",
    webRoute: "nexscore", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: true, supportsOffline: true,
    notificationChannel: nc("nexscore", "group_vapp_hermes", "default", true, false, true),
    shortcuts: [
      sc("nexscore_arcade", "Arcade & Boards", "faserf-app://nexscore?tab=arcade"),
      sc("nexscore_couch", "Couch Party", "faserf-app://nexscore?tab=couch"),
      sc("nexscore_discover", "Discover", "faserf-app://nexscore?tab=discover"),
      sc("nexscore_career", "Career & Quests", "faserf-app://nexscore?tab=career"),
    ],
    shareTargetMimeTypes: [],
  },
];

export const PLUGIN_SUBAPP_APPS: readonly VirtualSubAppSpec[] = [
  {
    id: "switchcraft", virtualPackage: "de.faserf.virtual.switchcraft", title: "SwitchCraft", shortTitle: "SwitchCraft",
    subtitle: "Silent installer packaging, WinGet & Intune tools", category: "PLUGIN", iconKey: "switchcraft",
    accentColorHex: "#D64938", backgroundColorHex: "#1A0A08", pwaSubdomainSlug: "switchcraft",
    webRoute: "switchcraft", webTab: null, hasSystemAlias: true, supportsPhone: true, supportsTv: false, supportsOffline: false,
    notificationChannel: nc("switchcraft", "group_vapp_hermes", "default", true),
    shortcuts: [
      sc("switchcraft_open", "Open SwitchCraft", "faserf-app://switchcraft"),
      sc("switchcraft_wizard", "Packaging Wizard", "faserf-app://switchcraft?tab=wizard"),
      sc("switchcraft_winget", "WinGet Search", "faserf-app://switchcraft?tab=winget"),
    ],
    shareTargetMimeTypes: ["text/plain", "application/octet-stream", "application/x-msdownload", "application/x-msi"],
  },
  {
    id: "morphe", virtualPackage: "de.faserf.virtual.morphe", title: "Morphe", shortTitle: "Morphe",
    subtitle: "Managed APK patching, updates & fleet sync", category: "PLUGIN", iconKey: "morphe",
    accentColorHex: "#A855F7", backgroundColorHex: "#140A24", pwaSubdomainSlug: "morphe",
    webRoute: "plugins", webTab: "morphe", hasSystemAlias: false, supportsPhone: true, supportsTv: false, supportsOffline: false,
    notificationChannel: nc("morphe", "group_vapp_hermes", "default"),
    shortcuts: [sc("morphe_open", "Patch Manager", "faserf-app://integrations")],
    shareTargetMimeTypes: [],
  },
];

export const ALL_SUBAPP_SPECS: readonly VirtualSubAppSpec[] = [
  ...VIRTUAL_SUBAPP_APPS,
  ...PLUGIN_SUBAPP_APPS,
];

const LEGACY_SUBAPP_ALIASES: Record<string, string> = {
  games: "nexscore",
  games_hub: "nexscore",
};

export function findSubAppById(id: string | null | undefined): VirtualSubAppSpec | null {
  if (!id) return null;
  const clean = id.trim().toLowerCase();
  const canonical = LEGACY_SUBAPP_ALIASES[clean] ?? clean;
  return ALL_SUBAPP_SPECS.find((a) => a.id === canonical) ?? null;
}

export function findSubAppBySlug(slug: string | null | undefined): VirtualSubAppSpec | null {
  if (!slug) return null;
  const clean = slug.trim().toLowerCase();
  const canonical = LEGACY_SUBAPP_ALIASES[clean] ?? clean;
  return ALL_SUBAPP_SPECS.find((a) => a.pwaSubdomainSlug.toLowerCase() === canonical) ?? null;
}
