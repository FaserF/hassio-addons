import { useCallback, useEffect, useState } from "react";

export type AddonThemeMode = "dark" | "light" | "oled" | "minimal";

export const ADDON_THEME_STORAGE_KEY = "faserf_addon_theme";

export function useFaserfTheme(initial: AddonThemeMode = "dark", storageKey = ADDON_THEME_STORAGE_KEY) {
  const [theme, setThemeState] = useState<AddonThemeMode>(() => {
    try {
      const saved = globalThis.localStorage?.getItem(storageKey);
      if (saved === "light" || saved === "dark" || saved === "oled" || saved === "minimal") {
        return saved;
      }
    } catch {
      // Storage unavailable
    }
    return initial;
  });

  useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    root.setAttribute("data-theme", theme === "light" ? "light" : theme === "oled" ? "oled" : "dark");
    root.setAttribute("data-faserf-theme", theme);
    try {
      globalThis.localStorage?.setItem(storageKey, theme);
    } catch {
      // Storage unavailable
    }
  }, [theme, storageKey]);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      if (prev === "dark") return "oled";
      if (prev === "oled") return "light";
      if (prev === "light") return "minimal";
      return "dark";
    });
  }, []);

  return { theme, setTheme: setThemeState, cycleTheme };
}
