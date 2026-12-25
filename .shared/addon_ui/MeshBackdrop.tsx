import { useEffect, useRef } from "react";
import { AmbientRibbonEngine } from "@faserf/ui-core";
import { readMeshMotionState } from "./mesh-backdrop-shared";

export interface MeshBackdropProps {
  colors?: [string, string, string];
  toColors?: [string, string, string];
  crossfadeProgress?: number;
  oled?: boolean;
  animated?: boolean;
  resolutionScale?: number;
}

// AmbientRibbonEngine.interpolateColor expects #rrggbb strings for smooth RGB crossfading.
const DEFAULT_CANVAS_COLORS: [string, string, string] = [
  "#4873de",
  "#864ad2",
  "#00958f",
];

/**
 * GPU-composited ambient ribbon backdrop powered by @faserf/ui-core AmbientRibbonEngine.
 * Shares reduced-motion / low-perf detection with LiquidMeshBackdrop.
 */
export function MeshBackdrop({
  colors = DEFAULT_CANVAS_COLORS,
  toColors,
  crossfadeProgress = 0,
  oled = false,
  animated = true,
  resolutionScale = 0.35,
}: MeshBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AmbientRibbonEngine | null>(null);
  const { prefersReduced, lowPerf } = readMeshMotionState();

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
        className="pointer-events-none fixed inset-0 z-0 bg-black"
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
