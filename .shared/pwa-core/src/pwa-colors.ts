/**
 * Manifest / meta colours derived from the @faserf/tokens SSoT eco accents.
 *
 * Web app manifests and `<meta name="theme-color">` do not reliably accept
 * `oklch()`, so the token values are converted to sRGB hex here. The oklch
 * triples mirror `faserf-tokens.json` (eco accents & neutral-zinc `--faserf-bg`).
 */

export type FaserfEco = "ha" | "jellyfin" | "infra" | "app" | "nexscore" | "switchcraft";

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

/** Eco accent hues from the @faserf/tokens SSoT contract (oklch L C H). */
export const ECO_ACCENTS: Readonly<Record<FaserfEco, Oklch>> = Object.freeze({
  ha: { l: 0.6, c: 0.15, h: 240 },
  jellyfin: { l: 0.55, c: 0.2, h: 300 },
  infra: { l: 0.6, c: 0.11, h: 190 },
  app: { l: 0.58, c: 0.17, h: 265 },
  nexscore: { l: 0.62, c: 0.17, h: 150 },
  switchcraft: { l: 0.6, c: 0.18, h: 30 },
});

/** Neutral-zinc page background mirroring `--faserf-bg` in `faserf-tokens.json`. */
export const BG_LIGHT = { l: 0.985, c: 0, h: 0 } as const;
export const BG_DARK = { l: 0.141, c: 0.005, h: 286 } as const;

export interface FaserfPwaColors {
  accent: string;
  light: { themeColor: string; backgroundColor: string };
  dark: { themeColor: string; backgroundColor: string };
}

function linearToSrgb(x: number): number {
  const v = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return Math.min(1, Math.max(0, v));
}

/** Convert an oklch colour to a `#rrggbb` sRGB hex string (gamut-clipped). */
export function oklchToHex({ l, c, h }: Oklch): string {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;
  const rgb = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return (
    "#" +
    rgb
      .map((ch) =>
        Math.round(linearToSrgb(ch) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

/** Resolve the light/dark theme + background colours for an eco. */
export function faserfPwaColors(eco: FaserfEco = "app"): FaserfPwaColors {
  const accent = ECO_ACCENTS[eco] ?? ECO_ACCENTS.app;
  const lightBg = oklchToHex(BG_LIGHT);
  const darkBg = oklchToHex(BG_DARK);
  return {
    accent: oklchToHex(accent),
    light: { themeColor: lightBg, backgroundColor: lightBg },
    dark: { themeColor: darkBg, backgroundColor: darkBg },
  };
}

/** Sync active artwork accent color into `<meta name="theme-color">`. */
export function syncArtworkThemeColor(hex: string): void {
  const doc = globalThis.document;
  if (!doc || !hex) return;
  let meta = doc.querySelector("meta[name='theme-color']") as HTMLMetaElement | null;
  if (!meta) {
    meta = doc.createElement("meta");
    meta.name = "theme-color";
    doc.head?.appendChild(meta);
  }
  meta.content = hex;
}
