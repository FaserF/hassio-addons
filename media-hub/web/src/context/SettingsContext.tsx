import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiFetch, type UiPrefs } from "../lib/api";

export const DEFAULT_PREFS: UiPrefs = {
  audio_format: "flac",
  audio_bitrate: "320k",
  crossfade_s: 4,
  amoled_mode: false,
  accent_color: "var(--faserf-accent)",
  glass_blur: 28,
  mesh_backdrop: true,
  density: "comfortable",
  animation_intensity: "full",
  default_tab: "home",
  language: "en",
  gapless_preload: true,
  builtin_fallback: true,
  normalize_volume: true,
  auto_update_plugins: false,
  cache_max_mb: 512,
  cache_ttl_days: 30,
  public_guest_mode_enabled: false,
  novnc_enabled: true,
  default_deduplication_enabled: true,
  allowed_spotify_accounts: [],
  allowed_youtube_accounts: [],
  local_cli_bridge_enabled: false,
  allowed_cli_commands: [],
};

interface SettingsContextValue {
  prefs: UiPrefs;
  refreshSettings: () => Promise<void>;
  updatePrefs: (patch: Partial<UiPrefs>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const [prefs, setPrefs] = useState<UiPrefs>(DEFAULT_PREFS);

  const refreshSettings = useCallback(async () => {
    if (!enabled) return;
    try {
      const res = await apiFetch<{ prefs?: Partial<UiPrefs> }>("/api/v1/settings");
      if (res.prefs) setPrefs((prev) => ({ ...prev, ...res.prefs }));
    } catch {
      // ignore transient errors
    }
  }, [enabled]);

  const updatePrefs = useCallback(async (patch: Partial<UiPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
    await apiFetch("/api/v1/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--revera-accent", prefs.accent_color);
    root.style.setProperty("--faserf-accent", prefs.accent_color);
    root.style.setProperty("--faserf-glass-blur", `blur(${prefs.glass_blur}px) saturate(175%)`);
    root.setAttribute("data-density", prefs.density);
    root.setAttribute("data-motion", prefs.animation_intensity || "full");
    if (prefs.amoled_mode) {
      root.setAttribute("data-amoled", "true");
    } else {
      root.removeAttribute("data-amoled");
    }
  }, [prefs.accent_color, prefs.amoled_mode, prefs.animation_intensity, prefs.density, prefs.glass_blur]);

  return (
    <SettingsContext.Provider value={{ prefs, refreshSettings, updatePrefs }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
