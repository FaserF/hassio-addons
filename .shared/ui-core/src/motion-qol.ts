/**
 * Cross-platform QoL micro-animation presets, motion-mode resolution,
 * progressive haptic feedback, and pure state math shared across FaserF Web PWAs.
 */
import { dampingFromRatio, prefersReducedMotion, type FaserfSpringSpec } from "./motion";

export type FaserfMotionMode = "full" | "subtle" | "reduced";
export type WebHapticKind = "tick" | "confirm" | "reject" | "edge";
export type EdgeBumpDirection = "left" | "right" | "up" | "down";

export function parseMotionMode(raw: string | null | undefined): FaserfMotionMode {
  const norm = raw?.trim().toLowerCase();
  if (norm === "subtle" || norm === "minimal" || norm === "calm" || norm === "soft") return "subtle";
  if (norm === "reduced" || norm === "off" || norm === "none" || norm === "false" || norm === "0") return "reduced";
  return "full";
}

export function resolveEffectiveMotionMode(
  preferred: FaserfMotionMode,
  osReduced: boolean = prefersReducedMotion(),
): FaserfMotionMode {
  return osReduced ? "reduced" : preferred;
}

export function allowsFunctionalFeedback(effective: FaserfMotionMode): boolean {
  return effective !== "reduced";
}

export function motionAmplitudeScale(effective: FaserfMotionMode): number {
  if (effective === "reduced") return 0;
  return effective === "subtle" ? 0.55 : 1;
}

export const FASERF_EXPRESSIVE_SPRINGS = {
  pop: { type: "spring", stiffness: 560, damping: dampingFromRatio(0.52, 560), mass: 1 },
  snappy: { type: "spring", stiffness: 540, damping: dampingFromRatio(0.64, 540), mass: 1 },
  shake: { type: "spring", stiffness: 780, damping: dampingFromRatio(0.42, 780), mass: 1 },
  settle: { type: "spring", stiffness: 420, damping: dampingFromRatio(0.76, 420), mass: 1 },
} as const satisfies Record<string, FaserfSpringSpec>;

export const REJECT_SHAKE_KEYFRAMES_PX = [-9, 7.5, -5, 2.5, 0] as const;
export const EDGE_BUMP_PX = 5;
export const EMPTY_BACKSPACE_DEBOUNCE_MS = 240;

export function scaledShakeKeyframesPx(mode: FaserfMotionMode): number[] {
  const scale = motionAmplitudeScale(mode);
  if (scale === 0) return REJECT_SHAKE_KEYFRAMES_PX.map(() => 0);
  return REJECT_SHAKE_KEYFRAMES_PX.map((v) => Number((v * scale).toFixed(2)));
}

export function edgeBumpOffset(direction: EdgeBumpDirection, mode: FaserfMotionMode): { x: number; y: number } {
  const mag = EDGE_BUMP_PX * motionAmplitudeScale(mode);
  if (mag === 0) return { x: 0, y: 0 };
  switch (direction) {
    case "left":
      return { x: -mag, y: 0 };
    case "right":
      return { x: mag, y: 0 };
    case "up":
      return { x: 0, y: -mag };
    case "down":
      return { x: 0, y: mag };
  }
}

export function shouldTriggerEmptyBackspace(key: string, currentValue: string): boolean {
  return (key === "Backspace" || key === "Delete") && currentValue.length === 0;
}

export interface RollingDigitDescriptor {
  char: string;
  direction: -1 | 0 | 1;
}

export function computeRollingDigits(prev: string, next: string): RollingDigitDescriptor[] {
  const result: RollingDigitDescriptor[] = [];
  for (let i = 0; i < next.length; i += 1) {
    const ch = next[i];
    const prevIdx = prev.length - (next.length - i);
    const prevCh = prevIdx >= 0 ? prev[prevIdx] : ch;
    let direction: -1 | 0 | 1 = 0;
    if (prevCh !== ch) {
      const pNum = Number(prevCh);
      const nNum = Number(ch);
      if (!Number.isNaN(pNum) && !Number.isNaN(nNum) && /\d/.test(prevCh) && /\d/.test(ch)) {
        direction = nNum > pNum ? 1 : -1;
      } else {
        direction = ch > prevCh ? 1 : -1;
      }
    }
    result.push({ char: ch, direction });
  }
  return result;
}

const HAPTIC_PATTERNS: Record<WebHapticKind, number | number[]> = {
  tick: 8,
  edge: 12,
  confirm: [10, 28, 16],
  reject: [22, 34, 26],
};

/** Progressive vibration feedback; silent no-op when unsupported or reduced motion is active. */
export function triggerWebHaptic(kind: WebHapticKind, mode: FaserfMotionMode = "full"): boolean {
  if (!allowsFunctionalFeedback(mode)) return false;
  const nav = globalThis.navigator as (Navigator & { vibrate?: (p: number | number[]) => boolean }) | undefined;
  if (!nav || typeof nav.vibrate !== "function") return false;
  try {
    return nav.vibrate(HAPTIC_PATTERNS[kind]);
  } catch {
    return false;
  }
}
