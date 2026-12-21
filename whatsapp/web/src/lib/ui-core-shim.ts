export type FaserfEco = "app" | "ha" | "jellyfin" | "infra" | "nexscore" | "switchcraft";
export type FaserfResolvedTheme = "light" | "dark";
export type FaserfThemePreference = "auto" | "light" | "dark";
export type FaserfThemeState = { theme: FaserfThemePreference; oled: boolean; resolved: FaserfResolvedTheme };
export type FaserfDataTableColumn = { key: string; label: string; align?: "left" | "center" | "right" };
export type StatTrend = "up" | "down" | "flat" | "neutral";
export type StatusBannerMode = "info" | "warn" | "error" | "ok";
export type ToastTone = "info" | "ok" | "warn" | "error";

export const FASERF_ECO_ATTR = "data-faserf-eco";
export const FASERF_OLED_STORAGE_KEY = "faserf-oled";
export const FASERF_THEME_STORAGE_KEY = "faserf-theme";

function normalizeTheme(raw: string | null): { theme: FaserfThemePreference; oled: boolean } {
  if (raw === "light" || raw === "light") return { theme: "light", oled: false };
  if (raw === "oled") return { theme: "dark", oled: true };
  if (raw === "glass" || raw === "dark") return { theme: "dark", oled: false };
  return { theme: "auto", oled: false };
}

function resolveTheme(theme: FaserfThemePreference): FaserfResolvedTheme {
  if (theme === "light") return "light";
  if (theme === "dark") return "dark";
  if (typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

export function getStoredThemeState(): FaserfThemeState {
  const ls = typeof globalThis.localStorage !== "undefined" ? globalThis.localStorage : null;
  const raw = ls ? ls.getItem(FASERF_THEME_STORAGE_KEY) : null;
  const norm = normalizeTheme(raw);
  const storedOled = ls ? ls.getItem(FASERF_OLED_STORAGE_KEY) : null;
  const oled = raw === "oled" ? true : storedOled === "1" || storedOled === "true";
  return { theme: norm.theme, oled, resolved: resolveTheme(norm.theme) };
}

export function applyTheme(
  theme: FaserfThemePreference,
  oled: boolean,
  opts?: { eco?: FaserfEco; persist?: boolean },
): FaserfThemeState {
  const resolved = resolveTheme(theme);
  if (typeof globalThis.document !== "undefined") {
    const el = globalThis.document.documentElement;
    el.setAttribute("data-faserf-theme", theme);
    el.setAttribute("data-faserf-theme", oled && resolved === "dark" ? "oled" : resolved);
    if (oled && resolved === "dark") el.setAttribute("data-faserf-oled", "");
    else el.removeAttribute("data-faserf-oled");
    if (opts?.eco) el.setAttribute(FASERF_ECO_ATTR, opts.eco);
  }
  if (opts?.persist && typeof globalThis.localStorage !== "undefined") {
    globalThis.localStorage.setItem(FASERF_THEME_STORAGE_KEY, theme);
    globalThis.localStorage.setItem(FASERF_OLED_STORAGE_KEY, oled ? "1" : "0");
  }
  return { theme, oled, resolved };
}

export function setEco(eco: FaserfEco): void {
  if (typeof globalThis.document !== "undefined") {
    globalThis.document.documentElement.setAttribute(FASERF_ECO_ATTR, eco);
  }
}

export function watchSystemTheme(cb: (next: FaserfThemeState) => void): () => void {
  if (typeof globalThis.matchMedia !== "function") return () => undefined;
  const mq = globalThis.matchMedia("(prefers-color-scheme: light)");
  const onChange = () => cb(getStoredThemeState());
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
