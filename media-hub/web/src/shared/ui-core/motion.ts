/**
 * Shared FaserF v8.1 motion & focus presets derived from faserf-tokens.json.
 * Framework-agnostic; compatible directly with framer-motion / motion transitions.
 */

export interface FaserfSpringSpec {
  type: "spring";
  stiffness: number;
  damping: number;
  mass: number;
}

export interface FaserfTweenSpec {
  type: "tween";
  duration: number;
  ease: readonly [number, number, number, number];
}

export const FASERF_DURATIONS_MS = {
  xs: 120,
  fast: 160,
  s: 180,
  base: 240,
  m: 260,
  slow: 360,
  l: 420,
} as const;

export const FASERF_EASINGS = {
  standard: [0.2, 0.0, 0.0, 1.0] as const,
  emphasized: [0.22, 1.0, 0.36, 1.0] as const,
  spring: [0.34, 1.56, 0.64, 1.0] as const,
} as const;

/**
 * Spring presets converted from W3C DTCG {dampingRatio, stiffness} to
 * framer-motion {stiffness, damping, mass} via damping = 2 * ratio * sqrt(k * m).
 */
export function dampingFromRatio(dampingRatio: number, stiffness: number, mass = 1): number {
  return Number((2 * dampingRatio * Math.sqrt(stiffness * mass)).toFixed(2));
}

export const FASERF_SPRINGS = {
  snappy: {
    type: "spring",
    stiffness: 520,
    damping: dampingFromRatio(0.78, 520),
    mass: 1,
  },
  fluid: {
    type: "spring",
    stiffness: 320,
    damping: dampingFromRatio(0.86, 320),
    mass: 1,
  },
  bouncy: {
    type: "spring",
    stiffness: 420,
    damping: dampingFromRatio(0.58, 420),
    mass: 1,
  },
} as const satisfies Record<string, FaserfSpringSpec>;

export const FASERF_FOCUS_TOKENS = {
  scale: 1.06,
  ringWidthPx: 2,
  glowAlpha: 0.28,
} as const;

export const FASERF_ARTWORK_TOKENS = {
  minContrast: 4.5,
  scrimTop: 0.32,
  scrimMid: 0.4,
  scrimBottom: 0.76,
  tonalSurfaceAlpha: 0.18,
} as const;

export function createTweenTransition(
  durationKey: keyof typeof FASERF_DURATIONS_MS = "base",
  easingKey: keyof typeof FASERF_EASINGS = "emphasized",
): FaserfTweenSpec {
  return {
    type: "tween",
    duration: FASERF_DURATIONS_MS[durationKey] / 1000,
    ease: FASERF_EASINGS[easingKey],
  };
}
