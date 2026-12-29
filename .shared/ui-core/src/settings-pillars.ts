/**
 * Canonical settings menu & soundscape contract synchronized with
 * `shared/settings-spec/settings-top-menu-spec.json`.
 * Introduces the universal 5-group layout (`general`, `appearance`, `connections`,
 * `plugins_updates`, `advanced`) while preserving legacy pillar IDs for compatibility.
 */
export type SettingsTopPillarId =
  | "os_settings"
  | "launcher_settings"
  | "in_app_settings"
  | "updates"
  | "about"
  | "general"
  | "appearance"
  | "connections"
  | "plugins_updates"
  | "advanced";

export type UnifiedSettingsGroupId =
  | "os_settings"
  | "general"
  | "appearance"
  | "connections"
  | "plugins_updates"
  | "advanced";

export type SettingsPlatform =
  | "android_tv"
  | "android_phone"
  | "windows_desktop"
  | "web_pwa";

export type InAppSettingsModuleId =
  | "media_cinema"
  | "music_player"
  | "video_hub"
  | "streaming_hub"
  | "hermes_agents"
  | "remote_cast_handoff"
  | "automations_messaging"
  | "plugins_extensions";

export type SoundscapeProfileId =
  | "warm_felt_marimba"
  | "pentatonic_raindrop_glass"
  | "velvet_air_zen_chime";

export interface SettingsTopPillarSpec {
  id: SettingsTopPillarId;
  label: string;
  iconKey: string;
  order: number;
  defaultHiddenInLauncher?: boolean;
  supportsBadge?: boolean;
  badgeCount?: number;
  modules?: readonly InAppSettingsModuleId[];
  legacySectionIds?: readonly string[];
}

export interface SoundscapeConfig {
  enabled: boolean;
  profile: SoundscapeProfileId;
  volumePct: number;
}

export interface FocusedAboutInfo {
  appName: string;
  versionName: string;
  releaseDate?: string | null;
  buildChannel?: string;
  commitShort?: string | null;
  installedChangelogMarkdown?: string;
  repoUrl?: string;
  docsUrl?: string;
  creditsLabel?: string;
}

export const IN_APP_SETTINGS_MODULES: readonly InAppSettingsModuleId[] = [
  "media_cinema",
  "music_player",
  "video_hub",
  "streaming_hub",
  "hermes_agents",
  "remote_cast_handoff",
  "automations_messaging",
  "plugins_extensions",
] as const;

export const SOUNDSCAPE_PROFILES: readonly { id: SoundscapeProfileId; label: string }[] = [
  { id: "warm_felt_marimba", label: "Soft Click" },
  { id: "pentatonic_raindrop_glass", label: "Subtle Tone" },
  { id: "velvet_air_zen_chime", label: "Quiet Chime" },
] as const;

export const DEFAULT_SOUNDSCAPE_CONFIG: SoundscapeConfig = {
  enabled: false,
  profile: "warm_felt_marimba",
  volumePct: 65,
};

/** Maps legacy pillar/section IDs into their canonical universal group. */
export function classifyLegacySectionId(sectionId: string): UnifiedSettingsGroupId | null {
  switch (sectionId.trim().toLowerCase()) {
    case "os_settings":
    case "android_os_settings":
    case "windows_os_settings":
    case "os":
      return "os_settings";
    case "general":
    case "launcher_settings":
    case "launcher":
      return "general";
    case "appearance":
    case "in_app_settings":
    case "theme":
    case "look":
      return "appearance";
    case "connections":
    case "integrations":
    case "media_hub":
    case "tv_remote":
    case "hermes_virtual_apps":
    case "apps":
      return "connections";
    case "plugins":
    case "updates":
    case "store_plugins":
    case "plugins_extensions":
    case "plugins_updates":
      return "plugins_updates";
    case "advanced":
    case "updates_about":
    case "about":
    case "diagnostics":
      return "advanced";
    default:
      return null;
  }
}

/** Returns universal 5-group settings layout (+ optional OS Settings shortcut). */
export function getUnifiedSettingsGroupsForPlatform(
  platform: SettingsPlatform = "web_pwa",
): SettingsTopPillarSpec[] {
  const groups: SettingsTopPillarSpec[] = [];
  if (platform !== "web_pwa") {
    groups.push({ id: "os_settings", label: "System Settings", iconKey: "android_settings", order: 0 });
  }
  groups.push(
    {
      id: "general",
      label: "General",
      iconKey: "general",
      order: 1,
      legacySectionIds: ["launcher_settings"],
    },
    {
      id: "appearance",
      label: "Appearance",
      iconKey: "appearance",
      order: 2,
      legacySectionIds: ["in_app_settings"],
    },
    {
      id: "connections",
      label: "Connections",
      iconKey: "connections",
      order: 3,
      modules: IN_APP_SETTINGS_MODULES,
    },
    {
      id: "plugins_updates",
      label: "Plugins & Updates",
      iconKey: "plugins_updates",
      order: 4,
      supportsBadge: true,
      legacySectionIds: ["plugins", "updates", "store_plugins", "plugins_extensions"],
    },
    {
      id: "advanced",
      label: "Advanced",
      iconKey: "advanced",
      order: 5,
      legacySectionIds: ["about", "updates_about"],
    },
  );
  return groups;
}

/** Canonical 5-group settings navigation list for Web/PWA surfaces. */
export const UNIFIED_WEB_SETTINGS_GROUPS: readonly SettingsTopPillarSpec[] =
  getUnifiedSettingsGroupsForPlatform("web_pwa");

/** Returns legacy 5-pillar top-level settings layout for backward compatibility. */
export function getSettingsPillarsForPlatform(
  platform: SettingsPlatform = "web_pwa",
): SettingsTopPillarSpec[] {
  const pillars: SettingsTopPillarSpec[] = [];
  if (platform === "android_tv" || platform === "android_phone") {
    pillars.push({ id: "os_settings", label: "Android Settings", iconKey: "android_settings", order: 0 });
  } else if (platform === "windows_desktop") {
    pillars.push({ id: "os_settings", label: "Windows Settings", iconKey: "android_settings", order: 0 });
  }
  pillars.push(
    { id: "launcher_settings", label: "Launcher Settings", iconKey: "launcher", order: 1 },
    {
      id: "in_app_settings",
      label: "In-App Settings",
      iconKey: "apps",
      order: 2,
      modules: IN_APP_SETTINGS_MODULES,
    },
    {
      id: "updates",
      label: "Updates",
      iconKey: "updates",
      order: 3,
      defaultHiddenInLauncher: true,
    },
    { id: "about", label: "About", iconKey: "about", order: 4 },
  );
  return pillars;
}

/** Legacy 4-pillar settings navigation list for Web/PWA surfaces. */
export const WEB_PWA_SETTINGS_PILLARS: readonly SettingsTopPillarSpec[] =
  getSettingsPillarsForPlatform("web_pwa");
