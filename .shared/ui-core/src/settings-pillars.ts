/**
 * Canonical 5-pillar top-level settings menu & soundscape contract synchronized with
 * `shared/settings-spec/settings-top-menu-spec.json`.
 * Web/PWA omits `os_settings` and renders the 4 remaining pillars.
 */
export type SettingsTopPillarId =
  | "os_settings"
  | "launcher_settings"
  | "in_app_settings"
  | "updates"
  | "about";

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
  modules?: readonly InAppSettingsModuleId[];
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
  { id: "warm_felt_marimba", label: "Warm Felt Marimba" },
  { id: "pentatonic_raindrop_glass", label: "Pentatonic Raindrop Glass" },
  { id: "velvet_air_zen_chime", label: "Velvet Air Zen Chime" },
] as const;

export const DEFAULT_SOUNDSCAPE_CONFIG: SoundscapeConfig = {
  enabled: false,
  profile: "warm_felt_marimba",
  volumePct: 65,
};

/** Returns canonical top-level settings pillars for the given platform (`web_pwa` omits OS Settings). */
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

/** Canonical 4-pillar settings navigation list for Web/PWA surfaces. */
export const WEB_PWA_SETTINGS_PILLARS: readonly SettingsTopPillarSpec[] =
  getSettingsPillarsForPlatform("web_pwa");
