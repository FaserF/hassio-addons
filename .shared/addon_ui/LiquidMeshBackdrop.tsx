import { DEFAULT_MESH_CSS_FALLBACKS, resolveMeshIntensity } from "./mesh-backdrop-shared";

export interface LiquidMeshBackdropProps {
  enabled?: boolean;
  amoledBlack?: boolean;
  dominantHex?: string;
  vibrantHex?: string;
  mutedHex?: string;
  intensity?: "full" | "reduced" | "off";
  /** Disabled by default for calm static surfaces; opt in to enable ambient drift. */
  animated?: boolean;
  position?: "fixed" | "absolute";
  className?: string;
}

/**
 * Calm tonal ambient mesh backdrop driven by artwork palette colors.
 * Shares palette defaults and reduced-motion / low-perf detection with MeshBackdrop.
 */
export function LiquidMeshBackdrop({
  enabled = true,
  amoledBlack = false,
  dominantHex = DEFAULT_MESH_CSS_FALLBACKS.dominant,
  vibrantHex = DEFAULT_MESH_CSS_FALLBACKS.vibrant,
  mutedHex = DEFAULT_MESH_CSS_FALLBACKS.muted,
  intensity = "full",
  animated = false,
  position = "fixed",
  className = "",
}: LiquidMeshBackdropProps) {
  const posClass = position === "fixed" ? "fixed inset-0" : "absolute inset-0";
  const effective = resolveMeshIntensity(enabled, amoledBlack, intensity);

  if (effective === "oled") {
    return (
      <div
        aria-hidden="true"
        data-testid="liquid-mesh-backdrop"
        data-intensity="oled"
        className={`pointer-events-none ${posClass} z-0 bg-black transition-opacity duration-500 ease-out ${className}`}
      />
    );
  }

  if (effective === "off") {
    return (
      <div
        aria-hidden="true"
        data-testid="liquid-mesh-backdrop"
        data-intensity="off"
        className={`pointer-events-none ${posClass} z-0 bg-[var(--faserf-bg)] transition-opacity duration-500 ease-out ${className}`}
      />
    );
  }

  const isFull = effective === "full";
  const orbOpacity = isFull ? "opacity-[0.34]" : "opacity-[0.18]";
  const orb2Opacity = isFull ? "opacity-[0.24]" : "opacity-[0.12]";
  const orb3Opacity = isFull ? "opacity-[0.18]" : "opacity-[0.10]";
  const animA =
    isFull && animated ? "motion-safe:animate-[faserfMeshDriftA_16s_ease-in-out_infinite_alternate]" : "";
  const animB =
    isFull && animated ? "motion-safe:animate-[faserfMeshDriftB_20s_ease-in-out_infinite_alternate]" : "";

  return (
    <div
      aria-hidden="true"
      data-testid="liquid-mesh-backdrop"
      data-intensity={effective}
      className={`pointer-events-none ${posClass} z-0 overflow-hidden bg-[var(--faserf-bg)] transition-opacity duration-500 ease-out ${className}`}
    >
      <style>{`
        @keyframes faserfMeshDriftA {
          0% { transform: translate3d(0, 0, 0) scale(1); }
          100% { transform: translate3d(6%, 5%, 0) scale(1.08); }
        }
        @keyframes faserfMeshDriftB {
          0% { transform: translate3d(0, 0, 0) scale(1.04); }
          100% { transform: translate3d(-5%, -4%, 0) scale(0.96); }
        }
      `}</style>
      <div
        className={`absolute -left-[18%] -top-[14%] h-[62vmax] w-[62vmax] rounded-full blur-[96px] transition-[background] duration-700 ease-out ${orbOpacity} ${animA}`}
        style={{ background: `radial-gradient(circle, ${dominantHex}, transparent 68%)` }}
      />
      <div
        className={`absolute -bottom-[20%] -right-[14%] h-[68vmax] w-[68vmax] rounded-full blur-[110px] transition-[background] duration-700 ease-out ${orb2Opacity} ${animB}`}
        style={{ background: `radial-gradient(circle, ${vibrantHex}, transparent 70%)` }}
      />
      <div
        className={`absolute left-[22%] top-[28%] h-[46vmax] w-[46vmax] rounded-full blur-[92px] transition-[background] duration-700 ease-out ${orb3Opacity}`}
        style={{ background: `radial-gradient(circle, ${mutedHex}, transparent 72%)` }}
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_top,transparent_0%,var(--faserf-bg)_88%)] opacity-60"
      />
    </div>
  );
}
