import { hex, rgb } from './common.js';
// OKLab matrices convert between linear sRGB and the perceptual coordinates.
function lab(colour) {
  const [r, g, b] = rgb(colour).map((v) =>
    v <= 10.31475 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function channels([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
}
export function blend(a, b, t) {
  const first = lab(a),
    last = lab(b);
  return fromLab(first.map((v, i) => v + (last[i] - v) * t));
}
export function neighbour(colour, degrees) {
  const [L, a, b] = lab(colour),
    angle = (degrees * Math.PI) / 180;
  return fromLab([
    L,
    a * Math.cos(angle) - b * Math.sin(angle),
    a * Math.sin(angle) + b * Math.cos(angle),
  ]);
}

function fromLab(value) {
  return hex(channels(value));
}
// OKLCH hues from 268 to 332 degrees read as violet, purple or lavender, which a page never invents (SKILL.md, Never)
const VIOLET = [268, 332];
const degrees = (h) => ((((h * 180) / Math.PI) % 360) + 360) % 360;
export const violetHue = (h) => {
  const d = degrees(h);
  return d >= VIOLET[0] && d <= VIOLET[1];
};
// four hues from the accent, 29 degrees apart, turning away from violet: toward lower hues unless that path crosses the
// violet band, then toward higher ones; a hue still inside the band moves to its nearer edge (r10: a red accent's
// spectrum ran through magenta into violet)
export function spectrum(accent, rich) {
  const [, a, b] = lab(accent),
    start = Math.atan2(b, a);
  const levels = [0.48, 0.58, 0.68, 0.81];
  if (Math.hypot(a, b) < 0.008) return levels.map((L) => fromLab([L, a * rich, b * rich]));
  const step = (29 * Math.PI) / 180,
    path = (sign) => levels.map((_, i) => start + sign * i * step);
  const hues = path(-1).some(violetHue) ? path(1) : path(-1);
  const away = (h) => {
    if (!violetHue(h)) return h;
    const d = degrees(h),
      mid = (VIOLET[0] + VIOLET[1]) / 2;
    return ((d < mid ? VIOLET[0] - 1 : VIOLET[1] + 1) * Math.PI) / 180;
  };
  return levels.map((L, i) => {
    const h = away(hues[i]);
    const colour = (c) => channels([L, c * Math.cos(h), c * Math.sin(h)]);
    let low = 0,
      high = 0.45;
    for (let n = 0; n < 13; n++) {
      const mid = (low + high) / 2;
      if (colour(mid).every((v) => v >= 0 && v <= 255)) low = mid;
      else high = mid;
    }
    return hex(colour(low * rich));
  });
}

export function oklch(colour) {
  const [lightness, a, b] = lab(colour);
  return [lightness, Math.hypot(a, b), Math.atan2(b, a)];
}

// Compress chroma at a fixed hue and lightness until the colour fits sRGB.
export function fromLch(lightness, chroma, hue) {
  const at = (c) => channels([lightness, c * Math.cos(hue), c * Math.sin(hue)]);
  let lo = 0,
    hi = chroma;
  if (at(hi).every((v) => v >= 0 && v <= 255)) return hex(at(hi));
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).every((v) => v >= 0 && v <= 255)) lo = mid;
    else hi = mid;
  }
  return hex(at(lo));
}
