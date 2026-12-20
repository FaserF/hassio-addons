export type FaserfEco = "app" | "ha" | "jellyfin" | "infra" | "nexscore" | "switchcraft";
export type FaserfResolvedTheme = "light" | "dark";
export type FaserfThemePreference = "auto" | "light" | "dark" | "oled";
export type FaserfThemeState = { theme: FaserfThemePreference; oled: boolean; resolved: FaserfResolvedTheme };
export type FaserfDataTableColumn = { key: string; label: string; align?: "left" | "center" | "right" };
export type StatTrend = "up" | "down" | "flat" | "neutral";
export type StatusBannerMode = "info" | "warn" | "error" | "ok";
export type ToastTone = "info" | "ok" | "warn" | "error";

export const FASERF_ECO_ATTR = "data-faserf-eco";
export const FASERF_OLED_STORAGE_KEY = "faserf-oled";
export const FASERF_THEME_STORAGE_KEY = "faserf-theme";

export function getStoredThemeState(): FaserfThemeState {
  const raw = typeof globalThis.localStorage !== "undefined" ? globalThis.localStorage.getItem(FASERF_THEME_STORAGE_KEY) : null;
  const theme = (raw === "light" || raw === "dark" || raw === "oled" ? raw : "dark") as FaserfThemePreference;
  const oled = typeof globalThis.localStorage !== "undefined" && globalThis.localStorage.getItem(FASERF_OLED_STORAGE_KEY) === "true";
  return { theme, oled, resolved: theme === "light" ? "light" : "dark" };
}

export function applyTheme(
  theme: FaserfThemePreference,
  oled: boolean,
  opts?: { eco?: FaserfEco; persist?: boolean },
): FaserfThemeState {
  const resolved: FaserfResolvedTheme = theme === "light" ? "light" : "dark";
  if (typeof globalThis.document !== "undefined") {
    globalThis.document.documentElement.setAttribute("data-faserf-theme", theme);
    if (oled) globalThis.document.documentElement.setAttribute("data-faserf-oled", "true");
    else globalThis.document.documentElement.removeAttribute("data-faserf-oled");
    if (opts?.eco) globalThis.document.documentElement.setAttribute(FASERF_ECO_ATTR, opts.eco);
  }
  if (opts?.persist && typeof globalThis.localStorage !== "undefined") {
    globalThis.localStorage.setItem(FASERF_THEME_STORAGE_KEY, theme);
    globalThis.localStorage.setItem(FASERF_OLED_STORAGE_KEY, String(oled));
  }
  return { theme, oled, resolved };
}

export function setEco(eco: FaserfEco): void {
  if (typeof globalThis.document !== "undefined") {
    globalThis.document.documentElement.setAttribute(FASERF_ECO_ATTR, eco);
  }
}

export function watchSystemTheme(_cb: (next: FaserfThemeState) => void): () => void {
  return () => undefined;
}
