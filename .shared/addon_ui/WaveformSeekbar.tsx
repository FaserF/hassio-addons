// SPDX-License-Identifier: MIT
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface WaveformSkipSegment {
  startSec: number;
  endSec: number;
  label?: string;
  color?: string;
}

export interface WaveformSeekbarProps {
  positionSec: number;
  durationSec: number;
  onSeekSec: (sec: number) => void;
  seed?: string;
  amplitudes?: number[];
  bufferedSec?: number;
  skipSegments?: WaveformSkipSegment[];
  accentColor?: string;
  barCount?: number;
  showTimestamps?: boolean;
  className?: string;
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function generateWaveformBars(seed: string, barCount = 72): number[] {
  if (barCount <= 0) return [];
  const h = hashSeed(seed);
  const bars: number[] = [];
  for (let i = 0; i < barCount; i += 1) {
    const phase = i / barCount;
    const envelope = 0.45 + 0.5 * Math.sin(phase * Math.PI);
    const detail =
      Math.abs(Math.sin(i * 1.37 + (h % 97) * 0.13)) * 0.55 +
      Math.abs(Math.sin(i * 0.61 + (h % 43) * 0.27)) * 0.45;
    bars.push(Math.max(0.16, Math.min(1, envelope * detail)));
  }
  return bars;
}

export function formatWaveformTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
    : `${m}:${String(rem).padStart(2, "0")}`;
}

/** Interactive sound-wave bar scrubber with SponsorBlock skip segments & keyboard support. */
export function WaveformSeekbar({
  positionSec,
  durationSec,
  onSeekSec,
  seed = "track",
  amplitudes,
  bufferedSec = 0,
  skipSegments = [],
  accentColor = "var(--faserf-accent)",
  barCount = 68,
  showTimestamps = true,
  className = "",
}: WaveformSeekbarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragFrac, setDragFrac] = useState(0);

  const bars = useMemo(
    () => (amplitudes && amplitudes.length > 0 ? amplitudes : generateWaveformBars(seed, barCount)),
    [amplitudes, seed, barCount],
  );
  const safeDur = Math.max(1, durationSec);
  const playedFrac = dragging ? dragFrac : Math.max(0, Math.min(1, positionSec / safeDur));
  const bufferedFrac = Math.max(0, Math.min(1, bufferedSec / safeDur));
  const shownSec = playedFrac * safeDur;

  const fracFromClientX = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (durationSec <= 0) return;
    setDragging(true);
    setDragFrac(fracFromClientX(e.clientX));
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragFrac(fracFromClientX(e.clientX));
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const next = fracFromClientX(e.clientX);
    setDragging(false);
    onSeekSec(next * safeDur);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (durationSec <= 0) return;
    const step = e.shiftKey ? 30 : 10;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSeekSec(Math.max(0, positionSec - step));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onSeekSec(Math.min(durationSec, positionSec + step));
    } else if (e.key === "Home") {
      e.preventDefault();
      onSeekSec(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onSeekSec(durationSec);
    }
  };

  return (
    <div className={`w-full select-none space-y-1.5 ${className}`}>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Playback timeline"
        aria-valuemin={0}
        aria-valuemax={Math.round(durationSec)}
        aria-valuenow={Math.round(shownSec)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={handleKeyDown}
        className="relative flex h-10 w-full cursor-pointer items-center gap-[2px] rounded-xl px-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--faserf-focus-ring)]"
      >
        {dragging && (
          <span
            style={{ left: `${playedFrac * 100}%` }}
            className="pointer-events-none absolute -top-6 -translate-x-1/2 rounded-full bg-[#0b1220]/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg"
          >
            {formatWaveformTime(shownSec)}
          </span>
        )}
        {bars.map((amp, idx) => {
          const frac = (idx + 0.5) / bars.length;
          const sec = frac * safeDur;
          const seg = skipSegments.find((s) => sec >= s.startSec && sec <= s.endSec);
          const color = seg
            ? seg.color ?? "#f59e0b"
            : frac <= playedFrac
              ? accentColor
              : frac <= bufferedFrac
                ? "rgba(255,255,255,0.36)"
                : "rgba(255,255,255,0.22)";
          return (
            <span
              key={idx}
              style={{
                height: `${Math.round(amp * 86)}%`,
                backgroundColor: color,
                opacity: seg && frac > playedFrac ? 0.55 : 1,
              }}
              className="flex-1 rounded-full transition-colors duration-100"
            />
          );
        })}
      </div>
      {showTimestamps && (
        <div className="flex items-center justify-between text-[11px] tabular-nums text-[var(--faserf-text-muted)]">
          <span>{formatWaveformTime(shownSec)}</span>
          <span>{formatWaveformTime(durationSec)}</span>
        </div>
      )}
    </div>
  );
}
