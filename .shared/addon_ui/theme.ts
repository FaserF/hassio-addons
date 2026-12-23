import { useCallback, useEffect, useState } from "react";
import {
  applyTheme,
  FASERF_BRAND_ATTR,
  FASERF_ECO_ATTR,
  FASERF_OLED_STORAGE_KEY,
  FASERF_THEME_STORAGE_KEY,
  getStoredThemeState,
  migrateLegacyThemeKey,
  setBrand,
  setEco,
  watchSystemTheme,
  type FaserfBrand,
  type FaserfEco,
  type FaserfResolvedTheme,
  type FaserfThemePreference,
} from "@faserf/ui-core/pure";

export type AddonThemeMode = FaserfThemePreference;
export type FaserfAccentPreset = "cyan" | "emerald" | "indigo" | "amber" | "coral";

/** @deprecated Use FASERF_THEME_STORAGE_KEY ("faserf-theme") from @faserf/ui-core/theme. */
export const ADDON_THEME_STORAGE_KEY = FASERF_THEME_STORAGE_KEY;
export const ADDON_OLED_STORAGE_KEY = FASERF_OLED_STORAGE_KEY;
export const ADDON_ACCENT_STORAGE_KEY = "faserf-eco";

export {
  FASERF_BRAND_ATTR,
  FASERF_ECO_ATTR,
  FASERF_OLED_STORAGE_KEY,
  FASERF_THEME_STORAGE_KEY,
  migrateLegacyThemeKey,
  type FaserfBrand,
  type FaserfEco,
  type FaserfResolvedTheme,
  type FaserfThemePreference,
};

export interface UseThemeBridgeOptions {
  eco?: FaserfEco;
  brand?: FaserfBrand;
  defaultTheme?: AddonThemeMode;
  migrateLegacy?: boolean;
  syncDarkClass?: boolean;
  syncTelegramWebApp?: boolean;
}

/**
 * Unified v8.0 theme bridge for React add-ons/apps (replaces manual localStorage + classList glue).
 */
export function useThemeBridge(options: UseThemeBridgeOptions = {}) {
  const {
    eco = "app",
    brand,
    defaultTheme = "auto",
    migrateLegacy = true,
    syncDarkClass = true,
    syncTelegramWebApp = false,
  } = options;

  const [state, setState] = useState<{
    theme: AddonThemeMode;
    oled: boolean;
    resolved: FaserfResolvedTheme;
  }>(() => {
    if (migrateLegacy) migrateLegacyThemeKey();
    const stored = getStoredThemeState();
    const hasStored =
      typeof globalThis.localStorage !== "undefined" &&
      globalThis.localStorage.getItem(FASERF_THEME_STORAGE_KEY) !== null;
    const theme = hasStored ? stored.theme : defaultTheme;
    return applyTheme(theme, stored.oled, { eco, brand, persist: false });
  });

  useEffect(() => {
    const root = globalThis.document?.documentElement;
    if (!root) return;
    if (syncDarkClass) {
      root.classList.toggle("dark", state.resolved === "dark");
      root.classList.toggle("light", state.resolved === "light");
    }
    if (brand) setBrand(brand, root);
    if (syncTelegramWebApp) {
      const tg = (globalThis as unknown as {
        Telegram?: { WebApp?: { setHeaderColor?: (c: string) => void; setBackgroundColor?: (c: string) => void } };
      }).Telegram?.WebApp;
      const bg = globalThis.getComputedStyle(root).getPropertyValue("--faserf-bg").trim();
      if (bg) {
        tg?.setHeaderColor?.(bg);
        tg?.setBackgroundColor?.(bg);
      }
    }
  }, [state.resolved, brand, syncDarkClass, syncTelegramWebApp]);

  useEffect(() => {
    const unwatch = watchSystemTheme((next) => setState(next));
    const onExternal = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: AddonThemeMode; oled: boolean; resolved: FaserfResolvedTheme }>).detail;
      if (detail) setState(detail);
    };
    globalThis.document?.documentElement?.addEventListener("faserf:theme-change", onExternal);
    return () => {
      unwatch();
      globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", onExternal);
    };
  }, []);

  const setTheme = useCallback(
    (theme: AddonThemeMode) => {
      setState(applyTheme(theme, state.oled, { eco, brand, persist: true }));
    },
    [state.oled, eco, brand],
  );

  const setOled = useCallback(
    (oled: boolean) => {
      setState(applyTheme(state.theme, oled, { eco, brand, persist: true }));
    },
    [state.theme, eco, brand],
  );

  const cycleTheme = useCallback(() => {
    const order: AddonThemeMode[] = ["auto", "light", "dark"];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setState(applyTheme(next, state.oled, { eco, brand, persist: true }));
  }, [state.theme, state.oled, eco, brand]);

  return {
    theme: state.theme,
    oled: state.oled,
    resolvedTheme: state.resolved,
    setTheme,
    setOled,
    cycleTheme,
    eco,
    brand,
    setEco,
    setBrand,
  };
}

export function useFaserfTheme(initial: AddonThemeMode = "auto", initialEco?: FaserfEco) {
  const [state, setState] = useState<{
    theme: AddonThemeMode;
    oled: boolean;
    resolved: FaserfResolvedTheme;
  }>(() => {
    const stored = getStoredThemeState();
    const hasStored =
      typeof globalThis.localStorage !== "undefined" &&
      globalThis.localStorage.getItem(FASERF_THEME_STORAGE_KEY) !== null;
    const theme = hasStored ? stored.theme : initial;
    return applyTheme(theme, stored.oled, { eco: initialEco, persist: false });
  });

  useEffect(() => {
    const next = applyTheme(state.theme, state.oled, { eco: initialEco, persist: true });
    if (next.resolved !== state.resolved) {
      setState(next);
    }
  }, [state.theme, state.oled, initialEco, state.resolved]);

  useEffect(() => {
    const unwatch = watchSystemTheme((next) => setState(next));
    const onExternal = (e: Event) => {
      const detail = (e as CustomEvent<{ theme: AddonThemeMode; oled: boolean; resolved: FaserfResolvedTheme }>).detail;
      if (detail) setState(detail);
    };
    globalThis.document?.documentElement?.addEventListener("faserf:theme-change", onExternal);
    return () => {
      unwatch();
      globalThis.document?.documentElement?.removeEventListener("faserf:theme-change", onExternal);
    };
  }, []);

  const setTheme = useCallback((theme: AddonThemeMode) => {
    setState(applyTheme(theme, state.oled, { persist: true }));
  }, [state.oled]);

  const setOled = useCallback((oled: boolean) => {
    setState(applyTheme(state.theme, oled, { persist: true }));
  }, [state.theme]);

  const cycleTheme = useCallback(() => {
    const order: AddonThemeMode[] = ["auto", "light", "dark"];
    const next = order[(order.indexOf(state.theme) + 1) % order.length];
    setState(applyTheme(next, state.oled, { persist: true }));
  }, [state.theme, state.oled]);

  const [eco, setEcoState] = useState<FaserfEco>(initialEco ?? "app");
  const updateEco = useCallback((nextEco: FaserfEco) => {
    setEcoState(nextEco);
    setEco(nextEco);
  }, []);

  return {
    theme: state.theme,
    oled: state.oled,
    resolvedTheme: state.resolved,
    setTheme,
    setOled,
    cycleTheme,
    eco,
    setEco: updateEco,
  };
}
