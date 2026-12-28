import { FASERF_MESH_COLORS } from "@faserf/ui-core";

export const DEFAULT_MESH_PALETTE: readonly [string, string, string] = [
  FASERF_MESH_COLORS.mesh1,
  FASERF_MESH_COLORS.mesh2,
  FASERF_MESH_COLORS.mesh3,
];

export const DEFAULT_MESH_CSS_FALLBACKS = {
  dominant: "var(--faserf-media-accent-fallback, var(--faserf-mesh-1))",
  vibrant: "var(--faserf-accent, var(--faserf-mesh-2))",
  muted: "var(--faserf-info, var(--faserf-mesh-3))",
} as const;

export interface MeshMotionState {
  prefersReduced: boolean;
  lowPerf: boolean;
}

/** Shared reduced-motion and low-performance detection for ambient mesh backdrops. */
export function readMeshMotionState(): MeshMotionState {
  const prefersReduced =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const lowPerf =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("faserf-low-perf");
  return { prefersReduced, lowPerf };
}

export function resolveMeshIntensity(
  enabled: boolean,
  amoledBlack: boolean,
  requested: "full" | "reduced" | "off",
): "oled" | "off" | "reduced" | "full" {
  if (amoledBlack) return "oled";
  if (!enabled || requested === "off") return "off";
  const { prefersReduced, lowPerf } = readMeshMotionState();
  if (requested === "reduced" || prefersReduced || lowPerf) return "reduced";
  return "full";
}
