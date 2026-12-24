import { motion } from "motion/react";

interface Props {
  colors: [string, string, string];
  amoled: boolean;
}

export function MeshBackdrop({ colors, amoled }: Props) {
  if (amoled) {
    return <div className="pointer-events-none fixed inset-0 z-0 bg-black" />;
  }
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--faserf-bg)]">
      <motion.div
        className="gpu-layer absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-45 blur-[110px]"
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 50, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: `radial-gradient(circle, ${colors[0]}, transparent 70%)` }}
      />
      <motion.div
        className="gpu-layer absolute -right-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-35 blur-[120px]"
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 60, -30, 0],
          scale: [1, 0.94, 1.07, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: `radial-gradient(circle, ${colors[1]}, transparent 70%)` }}
      />
      <motion.div
        className="gpu-layer absolute -bottom-1/4 left-1/3 h-[65vmax] w-[65vmax] rounded-full opacity-30 blur-[120px]"
        animate={{ x: [0, 35, -45, 0], y: [0, -35, 25, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: `radial-gradient(circle, ${colors[2]}, transparent 70%)` }}
      />
    </div>
  );
}
