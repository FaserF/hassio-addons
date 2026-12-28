/**
 * Shared FaserF v11.0 motion & focus presets derived from faserf-tokens.json.
 * Framework-agnostic; compatible directly with framer-motion / motion transitions.
 */
export * from "./tokens.generated";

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
  nonlinear: [0.8, 0.0, 0.2, 1.0] as const,
  menu: [0.2, 0.8, 0.2, 1.0] as const,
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

/** Returns true when the user prefers reduced motion via media query. */
export function prefersReducedMotion(): boolean {
  if (typeof globalThis.matchMedia !== "function") return false;
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Progressive-enhancement View Transitions helper.
 * Respects `prefers-reduced-motion: reduce` and executes `updateDom` synchronously
 * when `document.startViewTransition` is unavailable.
 */
export function runFaserfViewTransition(
  updateDom: () => void | Promise<void>,
): Promise<void> {
  const doc = globalThis.document as
    | (Document & {
        startViewTransition?: (
          cb: () => void | Promise<void>,
        ) => { finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> };
      })
    | undefined;

  if (!doc || typeof doc.startViewTransition !== "function" || prefersReducedMotion()) {
    try {
      const res = updateDom();
      return res instanceof Promise ? res.then(() => undefined) : Promise.resolve();
    } catch (err) {
      return Promise.reject(err);
    }
  }

  try {
    const transition = doc.startViewTransition(() => updateDom());
    return Promise.resolve(transition?.finished ?? transition?.updateCallbackDone).then(
      () => undefined,
      () => undefined,
    );
  } catch {
    const res = updateDom();
    return res instanceof Promise ? res.then(() => undefined) : Promise.resolve();
  }
}

/** Apple-style rubber-band resistance beyond a drag boundary. */
export function rubberbandOffset(overshoot: number, dimension: number, constant = 0.55): number {
  const safeDim = Math.max(1, dimension);
  return (overshoot * safeDim * constant) / (safeDim + constant * Math.abs(overshoot));
}

/** Exponential-decay momentum projection (px) matching fluid sheet physics. */
export function projectMomentum(initialVelocityPxPerSec: number, decelerationRate = 0.998): number {
  const clamped = Math.max(0.5, Math.min(0.9999, decelerationRate));
  return ((initialVelocityPxPerSec / 1000) * clamped) / (1 - clamped);
}
