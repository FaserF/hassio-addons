import {
  FASERF_GENERATED_SPATIAL_DEPTH_TOKENS,
  type FaserfSpatialDepthMode,
} from "./tokens.generated";

export type { FaserfSpatialDepthMode };

export interface SpatialDepthContext {
  mode: FaserfSpatialDepthMode;
  isOled?: boolean;
  reducedMotion?: boolean;
  isNightClock?: boolean;
  deepPowerSave?: boolean;
  dimFactor?: number;
}

/** Normalizes any wire/config string into a valid FaserF spatial depth mode. */
export function normalizeSpatialDepthMode(raw: unknown): FaserfSpatialDepthMode {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (s === "off" || s === "none" || s === "false" || s === "0") return "off";
  if (s === "cinema" || s === "cinematic" || s === "high" || s === "strong") return "cinema";
  return "subtle";
}

/**
 * Pure flatness guard mirroring `FaserfSpatialTokens.resolveEffectiveIntensity` in Kotlin.
 * Returns `0` (completely flat) for `off`, OLED, reduced-motion, `night-clock`, deep power save,
 * or dim factors at/below `dimFlatThreshold` (0.55), ramping smoothly from `dimRampStart` (0.85).
 */
export function resolveSpatialIntensity(ctx: SpatialDepthContext): number {
  if (ctx.mode === "off" || ctx.isOled || ctx.reducedMotion || ctx.isNightClock || ctx.deepPowerSave) {
    return 0;
  }
  const { dimFlatThreshold, dimRampStart } = FASERF_GENERATED_SPATIAL_DEPTH_TOKENS;
  const dim = Math.max(0, Math.min(1, ctx.dimFactor ?? 1));
  if (dim <= dimFlatThreshold) return 0;
  if (dim >= dimRampStart) return 1;
  const span = Math.max(0.01, dimRampStart - dimFlatThreshold);
  return Math.max(0, Math.min(1, (dim - dimFlatThreshold) / span));
}

/** Applies `data-spatial-depth` attribute onto a root element (defaults to `document.documentElement`). */
export function applySpatialDepthDataset(
  mode: FaserfSpatialDepthMode,
  root: HTMLElement | null = typeof document !== "undefined" ? document.documentElement : null,
): FaserfSpatialDepthMode {
  if (root) {
    root.dataset.spatialDepth = mode;
  }
  return mode;
}
