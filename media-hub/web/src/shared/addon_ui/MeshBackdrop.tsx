import { useEffect, useRef } from "react";
import { AmbientRibbonEngine } from "@faserf/ui-core";

export interface MeshBackdropProps {
  colors?: [string, string, string];
  toColors?: [string, string, string];
  crossfadeProgress?: number;
  oled?: boolean;
  animated?: boolean;
  resolutionScale?: number;
}

/**
 * GPU-composited ambient ribbon backdrop powered by @faserf/ui-core AmbientRibbonEngine.
 * Automatically solid #000000 in OLED mode and static under reduced motion.
 */
export function MeshBackdrop({
  colors = ["#3b82f6", "#8b5cf6", "#06b6d4"],
  toColors,
  crossfadeProgress = 0,
  oled = false,
  animated = true,
  resolutionScale = 0.35,
}: MeshBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AmbientRibbonEngine | null>(null);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const lowPerf =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("faserf-low-perf");

  useEffect(() => {
    if (oled || !canvasRef.current) return;
    const scale = lowPerf ? Math.min(resolutionScale, 0.2) : resolutionScale;
    const paused = !animated || prefersReduced;
    if (!engineRef.current) {
      engineRef.current = new AmbientRibbonEngine(canvasRef.current, {
        fromColors: colors,
        toColors,
        crossfadeProgress,
        resolutionScale: scale,
        paused,
      });
      engineRef.current.start();
    } else {
      engineRef.current.update({
        fromColors: colors,
        toColors,
        crossfadeProgress,
        resolutionScale: scale,
        paused,
      });
    }
  }, [colors, toColors, crossfadeProgress, oled, animated, prefersReduced, lowPerf, resolutionScale]);

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  if (oled) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[#000000]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--faserf-bg)]"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full opacity-90 blur-[48px] saturate-[135%]"
      />
    </div>
  );
}
