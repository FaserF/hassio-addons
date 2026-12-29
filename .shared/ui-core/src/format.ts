/**
 * @faserf/ui-core formatters (v6).
 *
 * Every formatter is total: it never returns `undefined`, `null`, `NaN`,
 * `Invalid Date` or `[object Object]`. Missing / invalid input renders the
 * fallback (default `"—"`). Locale resolution order:
 *   explicit `locale` → `hass.locale.language` → `hass.language` →
 *   `<html lang>` → `navigator.language` → `"en"`.
 */

export const FASERF_MISSING = "—";

/** Minimal Home Assistant shape used for locale resolution (no HA types needed). */
export interface FaserfLocaleSource {
  locale?: { language?: string; number_format?: string; time_format?: string } | null;
  language?: string | null;
}

export interface FaserfFormatBase {
  /** BCP-47 locale. Overrides `hass` / navigator detection. */
  locale?: string;
  /** Home Assistant `hass` object (or anything with `locale.language` / `language`). */
  hass?: FaserfLocaleSource | null;
  /** Rendered for missing / invalid values. Default `"—"`. */
  fallback?: string;
}

export type FaserfNumberFormatOptions = FaserfFormatBase & Intl.NumberFormatOptions;
export type FaserfDateInput = Date | string | number | null | undefined;

function validLocale(tag: string | null | undefined): string | undefined {
  if (!tag || typeof tag !== "string") return undefined;
  try {
    return Intl.getCanonicalLocales(tag.replace("_", "-"))[0];
  } catch {
    return undefined;
  }
}

/** Resolve the display locale from options / hass / document / navigator. */
export function resolveLocale(source?: FaserfFormatBase | FaserfLocaleSource | string | null): string {
  if (typeof source === "string") return validLocale(source) ?? resolveLocale();
  const opts = (source ?? {}) as FaserfFormatBase & FaserfLocaleSource;
  const hass = opts.hass ?? (opts.locale && typeof opts.locale === "object" ? opts : undefined);
  const candidates: Array<string | null | undefined> = [
    typeof opts.locale === "string" ? opts.locale : undefined,
    hass?.locale && typeof hass.locale === "object" ? hass.locale.language : undefined,
    hass?.language ?? (typeof opts.language === "string" ? opts.language : undefined),
    typeof document !== "undefined" ? document.documentElement?.lang : undefined,
    typeof navigator !== "undefined" ? navigator.language : undefined,
  ];
  for (const c of candidates) {
    const loc = validLocale(c);
    if (loc) return loc;
  }
  return "en";
}

/** True for null/undefined/""/NaN/±Infinity/invalid Date. */
export function isMissing(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (typeof value === "number") return !Number.isFinite(value);
  if (value instanceof Date) return Number.isNaN(value.getTime());
  return false;
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function toDate(value: FaserfDateInput): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function split<T extends FaserfFormatBase>(opts: T | undefined) {
  const { locale, hass, fallback, ...intl } = (opts ?? {}) as T;
  return { locale: resolveLocale({ locale, hass }), fallback: fallback ?? FASERF_MISSING, intl };
}

export function fmtNumber(value: unknown, opts?: FaserfNumberFormatOptions): string {
  const { locale, fallback, intl } = split(opts);
  const n = toNumber(value);
  if (n === null) return fallback;
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2, ...intl }).format(n);
  } catch {
    return String(n);
  }
}

export function fmtPercent(value: unknown, opts?: FaserfNumberFormatOptions): string {
  return fmtNumber(value, { style: "percent", maximumFractionDigits: 1, ...opts });
}

export function fmtCurrency(
  value: unknown,
  currency = "EUR",
  opts?: FaserfNumberFormatOptions,
): string {
  return fmtNumber(value, { style: "currency", currency, maximumFractionDigits: 2, ...opts });
}

/** Format large currency amounts compactly (e.g. `1,2 Tsd. €` / `$1.2K`). */
export function fmtCompactCurrency(
  value: unknown,
  currency = "EUR",
  opts?: FaserfNumberFormatOptions,
): string {
  return fmtNumber(value, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
    ...opts,
  });
}

/** Localized time-of-day greeting for panel headers (`de` / `en`). */
export function getTimeGreeting(locale = "en", userName?: string, now: Date = new Date()): string {
  const hour = now.getHours();
  const isDe = resolveLocale(locale).toLowerCase().startsWith("de");
  let base: string;
  if (isDe) {
    base = hour < 5 ? "Gute Nacht" : hour < 12 ? "Guten Morgen" : hour < 18 ? "Guten Tag" : "Guten Abend";
  } else {
    base = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  }
  const name = (userName ?? "").trim();
  return name ? `${base}, ${name}` : base;
}

export interface FaserfDateFormatOptions extends FaserfFormatBase, Intl.DateTimeFormatOptions {}

export function fmtDate(value: FaserfDateInput, opts?: FaserfDateFormatOptions): string {
  const { locale, fallback, intl } = split(opts);
  const d = toDate(value);
  if (!d) return fallback;
  const hasExplicit = Object.keys(intl).some((k) => k !== "timeZone" && k !== "hour12");
  try {
    return new Intl.DateTimeFormat(locale, hasExplicit ? intl : { dateStyle: "medium", ...intl }).format(d);
  } catch {
    return d.toISOString();
  }
}

export function fmtDateTime(value: FaserfDateInput, opts?: FaserfDateFormatOptions): string {
  return fmtDate(value, { dateStyle: "medium", timeStyle: "short", ...opts });
}

export interface FaserfRelativeOptions extends FaserfFormatBase {
  /** Reference time. Default `Date.now()`. */
  now?: FaserfDateInput;
  numeric?: "always" | "auto";
  style?: "long" | "short" | "narrow";
}

const REL_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
  ["second", 1],
];

export function fmtRelative(value: FaserfDateInput, opts?: FaserfRelativeOptions): string {
  const { locale, fallback } = split(opts);
  const d = toDate(value);
  const now = toDate(opts?.now ?? Date.now());
  if (!d || !now) return fallback;
  const diffSec = Math.round((d.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSec);
  const [unit, size] = REL_UNITS.find(([, s]) => abs >= s) ?? ["second", 1];
  try {
    return new Intl.RelativeTimeFormat(locale, {
      numeric: opts?.numeric ?? "auto",
      style: opts?.style ?? "long",
    }).format(Math.round(diffSec / size), unit);
  } catch {
    return fmtDateTime(d, { locale, fallback });
  }
}

export interface FaserfBytesOptions extends FaserfFormatBase {
  /** IEC (1024, KiB) instead of SI (1000, kB). Default false. */
  binary?: boolean;
  maximumFractionDigits?: number;
}

export function fmtBytes(value: unknown, opts?: FaserfBytesOptions): string {
  const { locale, fallback } = split(opts);
  const n = toNumber(value);
  if (n === null || n < 0) return fallback;
  const base = opts?.binary ? 1024 : 1000;
  const units = opts?.binary
    ? ["B", "KiB", "MiB", "GiB", "TiB", "PiB"]
    : ["B", "kB", "MB", "GB", "TB", "PB"];
  let i = 0;
  let v = n;
  while (v >= base && i < units.length - 1) {
    v /= base;
    i += 1;
  }
  const num = new Intl.NumberFormat(locale, {
    maximumFractionDigits: i === 0 ? 0 : (opts?.maximumFractionDigits ?? 1),
  }).format(v);
  return `${num} ${units[i]}`;
}

export interface FaserfDurationOptions extends FaserfFormatBase {
  /** Unit of the input value. Default `"ms"`. */
  unit?: "ms" | "s" | "min";
  /** Max number of parts shown (e.g. `2` → "1 h 5 min"). Default 2. */
  maxParts?: number;
  style?: "long" | "short" | "narrow";
}

const DUR_PARTS: Array<[Intl.NumberFormatOptions["unit"] & string, number]> = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
  ["second", 1_000],
];

export function fmtDuration(value: unknown, opts?: FaserfDurationOptions): string {
  const { locale, fallback } = split(opts);
  const n = toNumber(value);
  if (n === null || n < 0) return fallback;
  const factor = opts?.unit === "s" ? 1_000 : opts?.unit === "min" ? 60_000 : 1;
  let ms = Math.round(n * factor);
  const style = opts?.style ?? "narrow";
  if (ms < 1_000) {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "millisecond", unitDisplay: style }).format(ms);
  }
  const parts: string[] = [];
  for (const [unit, size] of DUR_PARTS) {
    if (parts.length >= (opts?.maxParts ?? 2)) break;
    const q = Math.floor(ms / size);
    if (q > 0 || (parts.length > 0 && unit !== "second")) {
      if (q > 0) parts.push(new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: style }).format(q));
      ms -= q * size;
    }
  }
  return parts.length ? parts.join(" ") : fallback;
}

/**
 * Safe generic text conversion for templates: primitives → string, Dates →
 * fmtDateTime, arrays → joined, plain objects → `label|name|title|value`
 * property or fallback. Never yields `[object Object]`.
 */
export function fmtValue(value: unknown, opts?: FaserfFormatBase): string {
  const fallback = opts?.fallback ?? FASERF_MISSING;
  if (isMissing(value)) return fallback;
  if (typeof value === "string") {
    const t = value.trim();
    return t === "undefined" || t === "null" || t === "NaN" || t === "Invalid Date" || t === "[object Object]"
      ? fallback
      : value;
  }
  if (typeof value === "number" || typeof value === "bigint") return fmtNumber(value, opts);
  if (typeof value === "boolean") return value ? "✓" : "✗";
  if (value instanceof Date) return fmtDateTime(value, opts);
  if (Array.isArray(value)) {
    const items = value.map((v) => fmtValue(v, { ...opts, fallback: "" })).filter(Boolean);
    return items.length ? items.join(", ") : fallback;
  }
  if (typeof value === "object") {
    const rec = value as Record<string, unknown>;
    for (const key of ["label", "name", "title", "value", "state"]) {
      if (key in rec && !isMissing(rec[key]) && typeof rec[key] !== "object") return fmtValue(rec[key], opts);
    }
    const own = (value as { toString?: () => string }).toString;
    if (own && own !== Object.prototype.toString) {
      const s = String(value);
      return s && s !== "[object Object]" ? s : fallback;
    }
    return fallback;
  }
  return fallback;
}

/** Normalize any thrown value to a human-readable message (never `[object Object]`). */
export function errorMessage(err: unknown, fallback = "Unexpected error"): string {
  if (isMissing(err)) return fallback;
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message || err.name || fallback;
  if (typeof err === "object") {
    const rec = err as Record<string, unknown>;
    for (const key of ["message", "error", "detail", "statusText", "reason"]) {
      const v = rec[key];
      if (typeof v === "string" && v.trim()) return v;
      if (v && typeof v === "object") {
        const nested = errorMessage(v, "");
        if (nested) return nested;
      }
    }
    if (typeof rec.status === "number") return `HTTP ${rec.status}`;
  }
  return fmtValue(err, { fallback });
}
