import { motion } from "framer-motion";

export interface EqualizerBarsProps {
  playing?: boolean;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const SIZE_MAP = {
  xs: { h: 12, w: 2.5, gap: "gap-[2px]" },
  sm: { h: 16, w: 3, gap: "gap-[2.5px]" },
  md: { h: 22, w: 3.5, gap: "gap-[3px]" },
};

const BAR_KEYFRAMES: number[][] = [
  [0.25, 1, 0.4, 0.85, 0.25],
  [0.9, 0.3, 1, 0.45, 0.9],
  [0.4, 0.85, 0.25, 0.95, 0.4],
];

export function EqualizerBars({ playing = false, size = "xs", className = "" }: EqualizerBarsProps) {
  const dim = SIZE_MAP[size];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-end ${dim.gap} ${className}`}
      style={{ height: dim.h }}
    >
      {BAR_KEYFRAMES.map((frames, idx) => (
        <motion.span
          key={idx}
          animate={playing ? { scaleY: frames } : { scaleY: 0.25 }}
          transition={
            playing
              ? { duration: 0.85 + idx * 0.14, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.25, ease: "easeOut" }
          }
          className="origin-bottom rounded-full bg-[var(--faserf-accent,#1ed760)]"
          style={{ width: dim.w, height: dim.h, willChange: "transform" }}
        />
      ))}
    </span>
  );
}
