import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export interface EqualizerBarsProps {
  playing?: boolean;
  size?: "xs" | "sm" | "md";
  analyser?: AnalyserNode | null;
  barCount?: number;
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

/**
 * Live WebAudio AnalyserNode equalizer bars with smooth decay fallback
 * when remote-casting or when no AnalyserNode is attached.
 */
export function EqualizerBars({
  playing = false,
  size = "xs",
  analyser = null,
  barCount = 3,
  className = "",
}: EqualizerBarsProps) {
  const dim = SIZE_MAP[size];
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const levelsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!analyser || typeof requestAnimationFrame !== "function") return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const count = Math.max(3, Math.min(12, barCount));
    if (levelsRef.current.length !== count) {
      levelsRef.current = Array.from({ length: count }, () => 0.18);
    }
    let rafId = 0;
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const step = Math.max(1, Math.floor((data.length * 0.65) / count));
      for (let i = 0; i < count; i += 1) {
        const raw = playing ? (data[i * step] ?? 0) / 255 : 0;
        const target = Math.max(0.18, raw);
        const prev = levelsRef.current[i] ?? 0.18;
        const next = target > prev ? target : prev * 0.86 + target * 0.14;
        levelsRef.current[i] = next;
        const el = barRefs.current[i];
        if (el) el.style.transform = `scaleY(${next.toFixed(3)})`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [analyser, playing, barCount]);

  if (analyser) {
    const count = Math.max(3, Math.min(12, barCount));
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-end ${dim.gap} ${className}`}
        style={{ height: dim.h }}
      >
        {Array.from({ length: count }).map((_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              barRefs.current[idx] = el;
            }}
            className="origin-bottom rounded-full bg-[var(--faserf-accent,#1ed760)]"
            style={{ width: dim.w, height: dim.h, transform: "scaleY(0.18)", willChange: "transform" }}
          />
        ))}
      </span>
    );
  }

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
