import { motion } from "framer-motion";

export interface MeshBackdropProps {
  colors?: [string, string, string];
  oled?: boolean;
  animated?: boolean;
}

/**
 * GPU-composited ambient chrome backdrop. Automatically solid in OLED mode and static under reduced motion.
 */
export function MeshBackdrop({
  colors = ["var(--faserf-accent)", "var(--faserf-info)", "var(--faserf-accent-300)"],
  oled = false,
  animated = true,
}: MeshBackdropProps) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (oled) {
    return <div className="pointer-events-none fixed inset-0 z-0 bg-[var(--faserf-bg)]" aria-hidden="true" />;
  }
  const animateMesh = animated && !prefersReduced;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--faserf-bg)]"
      aria-hidden="true"
    >
      <motion.div
        className="absolute -left-1/4 -top-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-25 blur-[110px]"
        animate={animateMesh ? { x: [0, 50, -25, 0], y: [0, -35, 40, 0] } : undefined}
        transition={animateMesh ? { duration: 18, repeat: Infinity, ease: "easeInOut" } : undefined}
        style={{ background: `radial-gradient(circle, ${colors[0]}, transparent 70%)` }}
      />
      <motion.div
        className="absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-20 blur-[120px]"
        animate={animateMesh ? { x: [0, -45, 35, 0], y: [0, 50, -25, 0] } : undefined}
        transition={animateMesh ? { duration: 22, repeat: Infinity, ease: "easeInOut" } : undefined}
        style={{ background: `radial-gradient(circle, ${colors[1]}, transparent 70%)` }}
      />
      <motion.div
        className="absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-15 blur-[120px]"
        animate={animateMesh ? { x: [0, 30, -40, 0], y: [0, -30, 20, 0] } : undefined}
        transition={animateMesh ? { duration: 24, repeat: Infinity, ease: "easeInOut" } : undefined}
        style={{ background: `radial-gradient(circle, ${colors[2]}, transparent 70%)` }}
      />
    </div>
  );
}
