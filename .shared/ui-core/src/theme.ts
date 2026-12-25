export type FaserfThemePreference = "auto" | "light" | "dark";
export type FaserfResolvedTheme = "light" | "dark";
export type FaserfEco = "ha" | "jellyfin" | "infra" | "app" | "nexscore" | "switchcraft";
export type FaserfBrand =
  | "default"
  | "indigo-emerald"
  | "navy-cyan"
  | "fintech"
  | "media"
  | "infra";

export const FASERF_ECOS: readonly FaserfEco[] = [
  "app",
  "ha",
  "jellyfin",
  "infra",
  "nexscore",
  "switchcraft",
];

export const FASERF_BRANDS: readonly FaserfBrand[] = [
  "default",
  "indigo-emerald",
  "navy-cyan",
  "fintech",
  "media",
  "infra",
];

export const FASERF_ECO_DEFAULT_BRAND: Readonly<Record<FaserfEco, FaserfBrand>> = {
  app: "default",
  ha: "navy-cyan",
  jellyfin: "media",
  infra: "infra",
  nexscore: "fintech",
  switchcraft: "indigo-emerald",
};

export function getDefaultBrandForEco(eco: FaserfEco): FaserfBrand {
  return FASERF_ECO_DEFAULT_BRAND[eco] ?? "default";
}

export const FASERF_THEME_STORAGE_KEY = "faserf-theme";
export const FASERF_OLED_STORAGE_KEY = "faserf-oled";
export const FASERF_ECO_ATTR = "data-faserf-eco";
export const FASERF_BRAND_ATTR = "data-faserf-brand";
export const FASERF_THEME_ATTR = "data-faserf-theme";
export const FASERF_OLED_ATTR = "data-faserf-oled";

const LEGACY_THEME_KEYS = [
  "faserf_addon_theme",
  "faserf_theme",
  "faserf-theme-pref",
  "theme",
] as const;

export interface FaserfThemeState {
  theme: FaserfThemePreference;
  oled: boolean;
  resolved: FaserfResolvedTheme;
}

export interface HaHassThemeLike {
  themes?: {
    darkMode?: boolean;
  };
}

function normalizeLegacyValue(raw: string | null | undefined): {
  theme: FaserfThemePreference;
  oled?: boolean;
} | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === "auto") return { theme: "auto" };
  if (v === "light") return { theme: "light", oled: false };
  if (v === "dark") return { theme: "dark" };
  if (v === "glass") return { theme: "dark", oled: false };
  if (v === "minimal") return { theme: "light", oled: false };
  if (v === "oled") return { theme: "dark", oled: true };
  return null;
}

function safeStorageGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Storage unavailable (private mode, sandboxed iframe)
  }
}

function parseColorLuminance(color: string): number | null {
  const value = color.trim().toLowerCase();
  if (!value) return null;
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hexMatch) {
    const raw = hexMatch[1];
    const hex = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
    const r = Number.parseInt(hex.slice(0, 2), 16) / 255;
    const g = Number.parseInt(hex.slice(2, 4), 16) / 255;
    const b = Number.parseInt(hex.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const rgbMatch = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/.exec(value);
  if (rgbMatch) {
    const r = Number(rgbMatch[1]) / 255;
    const g = Number(rgbMatch[2]) / 255;
    const b = Number(rgbMatch[3]) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const oklchMatch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (oklchMatch) {
    const l = oklchMatch[2] === "%" ? Number(oklchMatch[1]) / 100 : Number(oklchMatch[1]);
    return Math.max(0, Math.min(1, l * l));
  }
  const hslMatch = /^hsla?\(\s*[\d.]+(?:deg|rad|turn|grad)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/.exec(value);
  if (hslMatch) {
    const l = Number(hslMatch[2]) / 100;
    return Math.max(0, Math.min(1, l));
  }
  return null;
}

export function detectHaDarkMode(hass?: HaHassThemeLike | null, root?: HTMLElement | null): boolean | null {
  if (typeof hass?.themes?.darkMode === "boolean") {
    return hass.themes.darkMode;
  }
  const target = root ?? globalThis.document?.documentElement;
  if (target && typeof globalThis.getComputedStyle === "function") {
    const bg = globalThis.getComputedStyle(target).getPropertyValue("--primary-background-color");
    const lum = parseColorLuminance(bg);
    if (lum !== null) return lum < 0.5;
  }
  return null;
}

export function resolveTheme(
  theme: FaserfThemePreference,
  hass?: HaHassThemeLike | null,
  root?: HTMLElement | null,
): FaserfResolvedTheme {
  if (theme === "light") return "light";
  if (theme === "dark") return "dark";
  const haDark = detectHaDarkMode(hass, root);
  if (haDark !== null) return haDark ? "dark" : "light";
  if (typeof globalThis.matchMedia === "function") {
    return globalThis.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return "dark";
}

export function getStoredThemeState(
  root: HTMLElement | null = globalThis.document?.documentElement ?? null,
): { theme: FaserfThemePreference; oled: boolean } {
  const current = safeStorageGet(FASERF_THEME_STORAGE_KEY);
  const currentOled = safeStorageGet(FASERF_OLED_STORAGE_KEY);
  const parsedCurrent = normalizeLegacyValue(current);

  if (parsedCurrent) {
    const oled =
      currentOled === "1" ? true : currentOled === "0" ? false : Boolean(parsedCurrent.oled);
    if (current !== parsedCurrent.theme) {
      safeStorageSet(FASERF_THEME_STORAGE_KEY, parsedCurrent.theme);
    }
    if (currentOled === null && parsedCurrent.oled !== undefined) {
      safeStorageSet(FASERF_OLED_STORAGE_KEY, oled ? "1" : "0");
    }
    return { theme: parsedCurrent.theme, oled };
  }

  for (const key of LEGACY_THEME_KEYS) {
    const legacy = normalizeLegacyValue(safeStorageGet(key));
    if (legacy) {
      const oled = Boolean(legacy.oled);
      safeStorageSet(FASERF_THEME_STORAGE_KEY, legacy.theme);
      safeStorageSet(FASERF_OLED_STORAGE_KEY, oled ? "1" : "0");
      return { theme: legacy.theme, oled };
    }
  }

  const attrLegacy = normalizeLegacyValue(root?.getAttribute("data-theme"));
  if (attrLegacy) {
    const oled = Boolean(attrLegacy.oled);
    safeStorageSet(FASERF_THEME_STORAGE_KEY, attrLegacy.theme);
    safeStorageSet(FASERF_OLED_STORAGE_KEY, oled ? "1" : "0");
    return { theme: attrLegacy.theme, oled };
  }

  return {
    theme: "auto",
    oled: currentOled === "1",
  };
}

function safeStorageRemove(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    // Storage unavailable (private mode, sandboxed iframe)
  }
}

/**
 * One-time migration from legacy storage keys (e.g. `theme`, `faserf_theme`)
 * into the canonical `faserf-theme` / `faserf-oled` keys, removing old keys.
 */
export function migrateLegacyThemeKey(extraKeys: readonly string[] = []): FaserfThemePreference | null {
  const existing = normalizeLegacyValue(safeStorageGet(FASERF_THEME_STORAGE_KEY));
  const keys = [...LEGACY_THEME_KEYS, ...extraKeys];
  let migrated: FaserfThemePreference | null = existing?.theme ?? null;

  for (const key of keys) {
    if (key === FASERF_THEME_STORAGE_KEY || key === FASERF_OLED_STORAGE_KEY) continue;
    const raw = safeStorageGet(key);
    if (raw === null) continue;
    const parsed = normalizeLegacyValue(raw);
    if (!existing && parsed && migrated === null) {
      safeStorageSet(FASERF_THEME_STORAGE_KEY, parsed.theme);
      if (parsed.oled !== undefined) {
        safeStorageSet(FASERF_OLED_STORAGE_KEY, parsed.oled ? "1" : "0");
      }
      migrated = parsed.theme;
    }
    safeStorageRemove(key);
  }
  return migrated;
}

export function applyTheme(
  theme: FaserfThemePreference,
  oled: boolean,
  options?: {
    root?: HTMLElement | null;
    eco?: FaserfEco;
    brand?: FaserfBrand;
    hass?: HaHassThemeLike | null;
    persist?: boolean;
  },
): FaserfThemeState {
  const root = options?.root ?? globalThis.document?.documentElement ?? null;
  const resolved = resolveTheme(theme, options?.hass, root);
  const effectiveOled = resolved === "dark" && oled;

  if (options?.persist !== false) {
    safeStorageSet(FASERF_THEME_STORAGE_KEY, theme);
    safeStorageSet(FASERF_OLED_STORAGE_KEY, oled ? "1" : "0");
  }

  if (root) {
    root.setAttribute(FASERF_THEME_ATTR, theme);
    root.style.colorScheme = resolved;
    if (effectiveOled) {
      root.setAttribute(FASERF_OLED_ATTR, "");
    } else {
      root.removeAttribute(FASERF_OLED_ATTR);
    }
    if (options?.eco) {
      root.setAttribute(FASERF_ECO_ATTR, options.eco);
    }
    if (options?.brand) {
      root.setAttribute(FASERF_BRAND_ATTR, options.brand);
    }
    root.dispatchEvent(
      new CustomEvent<FaserfThemeState>("faserf:theme-change", {
        bubbles: true,
        detail: { theme, oled, resolved },
      }),
    );
  }

  return { theme, oled, resolved };
}

export function setStoredTheme(
  theme: FaserfThemePreference,
  root?: HTMLElement | null,
  hass?: HaHassThemeLike | null,
): FaserfThemeState {
  const { oled } = getStoredThemeState(root);
  return applyTheme(theme, oled, { root, hass, persist: true });
}

export function setStoredOled(
  oled: boolean,
  root?: HTMLElement | null,
  hass?: HaHassThemeLike | null,
): FaserfThemeState {
  const { theme } = getStoredThemeState(root);
  return applyTheme(theme, oled, { root, hass, persist: true });
}

export function setEco(eco: FaserfEco, root: HTMLElement | null = globalThis.document?.documentElement ?? null): void {
  if (root) root.setAttribute(FASERF_ECO_ATTR, eco);
}

export function setBrand(brand: FaserfBrand, root: HTMLElement | null = globalThis.document?.documentElement ?? null): void {
  if (root) root.setAttribute(FASERF_BRAND_ATTR, brand);
}

export function watchSystemTheme(
  onChange: (state: FaserfThemeState) => void,
  options?: { root?: HTMLElement | null; hass?: HaHassThemeLike | null },
): () => void {
  if (typeof globalThis.matchMedia !== "function") return () => undefined;
  const mql = globalThis.matchMedia("(prefers-color-scheme: light)");
  const handler = () => {
    const stored = getStoredThemeState(options?.root);
    if (stored.theme === "auto") {
      onChange(applyTheme("auto", stored.oled, { root: options?.root, hass: options?.hass, persist: false }));
    }
  };
  mql.addEventListener?.("change", handler);
  return () => mql.removeEventListener?.("change", handler);
}

export function initFaserfTheme(options?: {
  defaultTheme?: FaserfThemePreference;
  eco?: FaserfEco;
  brand?: FaserfBrand;
  migrateLegacy?: boolean;
  root?: HTMLElement | null;
  hass?: HaHassThemeLike | null;
}): FaserfThemeState {
  if (options?.migrateLegacy !== false) {
    migrateLegacyThemeKey();
  }
  const stored = getStoredThemeState(options?.root);
  const theme =
    safeStorageGet(FASERF_THEME_STORAGE_KEY) !== null
      ? stored.theme
      : (options?.defaultTheme ?? stored.theme);
  return applyTheme(theme, stored.oled, {
    root: options?.root,
    eco: options?.eco,
    brand: options?.brand,
    hass: options?.hass,
    persist: false,
  });
}
