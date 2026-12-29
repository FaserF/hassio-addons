/**
 * OKLCH Cover Palette Extractor (YDS 2.1) with LRU cache and WCAG-AA foreground selection.
 */

export interface OklchColor {
  l: number;
  c: number;
  h: number;
}

export interface ArtworkPalette {
  dominant: string;
  vibrant: string;
  muted: string;
  onDominant: "#090a0d" | "#f8fafc";
  onVibrant: "#090a0d" | "#f8fafc";
  background: string;
  oklch: { dominant: OklchColor; vibrant: OklchColor; muted: OklchColor };
}

export const DEFAULT_MEDIA_ACCENT = "#fa233b";

const DEFAULT_PALETTE: ArtworkPalette = {
  dominant: "#fa233b",
  vibrant: "#ff375f",
  muted: "#3b1420",
  onDominant: "#f8fafc",
  onVibrant: "#f8fafc",
  background: "#12060a",
  oklch: {
    dominant: { l: 0.61, c: 0.23, h: 18 },
    vibrant: { l: 0.66, c: 0.23, h: 14 },
    muted: { l: 0.23, c: 0.07, h: 12 },
  },
};

const MAX_CACHE = 48;
const paletteCache = new Map<string, ArtworkPalette>();

function srgbToLinear(v: number): number {
  const n = v / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

export function rgbToOklch(r: number, g: number, b: number): OklchColor {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bv = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.sqrt(a * a + bv * bv);
  const h = ((Math.atan2(bv, a) * 180) / Math.PI + 360) % 360;
  return { l: Number(L.toFixed(3)), c: Number(c.toFixed(3)), h: Number(h.toFixed(1)) };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g).toString(16).padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}

export function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function contrastTextHex(r: number, g: number, b: number): "#090a0d" | "#f8fafc" {
  const lum = relativeLuminance(r, g, b);
  const contrastWhite = 1.05 / (lum + 0.05);
  const contrastDark = (lum + 0.05) / 0.055;
  return contrastWhite >= contrastDark ? "#f8fafc" : "#090a0d";
}

function touchCache(key: string, value: ArtworkPalette): ArtworkPalette {
  if (paletteCache.has(key)) paletteCache.delete(key);
  paletteCache.set(key, value);
  if (paletteCache.size > MAX_CACHE) {
    const oldest = paletteCache.keys().next().value;
    if (oldest !== undefined) paletteCache.delete(oldest);
  }
  return value;
}

export function extractPaletteFromPixels(pixels: Uint8ClampedArray, cacheKey?: string): ArtworkPalette {
  if (cacheKey && paletteCache.has(cacheKey)) {
    return touchCache(cacheKey, paletteCache.get(cacheKey)!);
  }
  const buckets = new Map<number, { r: number; g: number; b: number; count: number; satSum: number }>();
  for (let i = 0; i < pixels.length; i += 16) {
    const a = pixels[i + 3] ?? 255;
    if (a < 180) continue;
    const r = pixels[i] ?? 0;
    const g = pixels[i + 1] ?? 0;
    const b = pixels[i + 2] ?? 0;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const entry = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0, satSum: 0 };
    entry.r += r;
    entry.g += g;
    entry.b += b;
    entry.count += 1;
    entry.satSum += sat;
    buckets.set(key, entry);
  }
  if (buckets.size === 0) return DEFAULT_PALETTE;
  const sorted = [...buckets.values()].sort((x, y) => y.count - x.count);
  const dom = sorted[0]!;
  const dr = dom.r / dom.count;
  const dg = dom.g / dom.count;
  const db = dom.b / dom.count;
  const vib =
    [...buckets.values()].sort((x, y) => y.satSum / y.count * Math.log2(y.count + 1) - x.satSum / x.count * Math.log2(x.count + 1))[0] ??
    dom;
  const vr = vib.r / vib.count;
  const vg = vib.g / vib.count;
  const vb = vib.b / vib.count;
  const mr = dr * 0.35;
  const mg = dg * 0.35;
  const mb = db * 0.35;

  const palette: ArtworkPalette = {
    dominant: rgbToHex(dr, dg, db),
    vibrant: rgbToHex(vr, vg, vb),
    muted: rgbToHex(mr, mg, mb),
    onDominant: contrastTextHex(dr, dg, db),
    onVibrant: contrastTextHex(vr, vg, vb),
    background: rgbToHex(dr * 0.14, dg * 0.14, db * 0.18),
    oklch: {
      dominant: rgbToOklch(dr, dg, db),
      vibrant: rgbToOklch(vr, vg, vb),
      muted: rgbToOklch(mr, mg, mb),
    },
  };
  return cacheKey ? touchCache(cacheKey, palette) : palette;
}

export async function extractArtworkPalette(imageUrl: string): Promise<ArtworkPalette> {
  if (!imageUrl) return DEFAULT_PALETTE;
  if (paletteCache.has(imageUrl)) return touchCache(imageUrl, paletteCache.get(imageUrl)!);
  if (typeof document === "undefined" || typeof Image === "undefined") return DEFAULT_PALETTE;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 32;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(DEFAULT_PALETTE);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        resolve(extractPaletteFromPixels(data, imageUrl));
      } catch {
        resolve(DEFAULT_PALETTE);
      }
    };
    img.onerror = () => resolve(DEFAULT_PALETTE);
    img.src = imageUrl;
  });
}

export const extractPaletteFromImageUrl = extractArtworkPalette;

export function clearPaletteCache(): void {
  paletteCache.clear();
}
