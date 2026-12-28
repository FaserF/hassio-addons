// SPDX-License-Identifier: MIT
import { Check, Clock, FastForward, Moon, Minus, Plus } from "lucide-react";

export interface ProOsdTrackOption {
  id: string;
  label: string;
  detail?: string;
  selected?: boolean;
}

export interface ProOsdHeaderProps {
  title: string;
  subtitle?: string;
  endsAtLabel?: string | null;
  sleepTimerLabel?: string | null;
  speedBoostActive?: boolean;
}

export function computeEndsAtLabel(
  nowMs: number,
  positionSec: number,
  durationSec: number,
  speed = 1,
): string | null {
  if (durationSec <= 0 || positionSec >= durationSec) return null;
  const safeSpeed = Math.max(0.25, Math.min(8, speed));
  const remainingMs = ((durationSec - positionSec) * 1000) / safeSpeed;
  const d = new Date(nowMs + remainingMs);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Compact Pro Video OSD status header displaying live finish time, sleep timer & 2x boost pills. */
export function ProOsdHeader({
  title,
  subtitle,
  endsAtLabel,
  sleepTimerLabel,
  speedBoostActive,
}: ProOsdHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-bold text-white sm:text-lg">{title}</h3>
        {subtitle && <p className="truncate text-xs text-slate-300">{subtitle}</p>}
      </div>
      {speedBoostActive && (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/50 bg-[#070b14]/80 px-2.5 py-1 text-[11px] font-bold text-sky-300">
          <FastForward className="h-3 w-3" /> 2.0x
        </span>
      )}
      {sleepTimerLabel && (
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/45 bg-[#070b14]/80 px-2.5 py-1 text-[11px] font-semibold text-violet-200">
          <Moon className="h-3 w-3" /> {sleepTimerLabel}
        </span>
      )}
      {endsAtLabel && (
        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#070b14]/80 px-2.5 py-1 text-[11px] font-semibold text-slate-100">
          <Clock className="h-3 w-3" /> Ends {endsAtLabel}
        </span>
      )}
    </div>
  );
}

export interface ProSplitTrackPopoverProps {
  audioTracks: ProOsdTrackOption[];
  subtitleTracks: ProOsdTrackOption[];
  audioOffsetMs: number;
  subtitleOffsetMs: number;
  onSelectAudio: (id: string) => void;
  onSelectSubtitle: (id: string) => void;
  onAudioOffsetChange: (nextMs: number) => void;
  onSubtitleOffsetChange: (nextMs: number) => void;
  onClose: () => void;
}

/** Side-by-side 2-column Audio & Subtitle selector popover with ±50ms live sync offset controls. */
export function ProSplitTrackPopover({
  audioTracks,
  subtitleTracks,
  audioOffsetMs,
  subtitleOffsetMs,
  onSelectAudio,
  onSelectSubtitle,
  onAudioOffsetChange,
  onSubtitleOffsetChange,
  onClose,
}: ProSplitTrackPopoverProps) {
  const renderCol = (
    heading: string,
    tracks: ProOsdTrackOption[],
    offsetMs: number,
    onSelect: (id: string) => void,
    onOffset: (nextMs: number) => void,
  ) => (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{heading}</span>
        <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
          <button type="button" onClick={() => onOffset(offsetMs - 50)} aria-label={`${heading} delay minus 50ms`} className="p-0.5 hover:text-white">
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[46px] text-center tabular-nums">
            {offsetMs > 0 ? `+${offsetMs}` : offsetMs} ms
          </span>
          <button type="button" onClick={() => onOffset(offsetMs + 50)} aria-label={`${heading} delay plus 50ms`} className="p-0.5 hover:text-white">
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
        {tracks.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => onSelect(tr.id)}
            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
              tr.selected
                ? "bg-[var(--faserf-accent)]/20 font-bold text-white ring-1 ring-[var(--faserf-accent)]/50"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            <div className="min-w-0">
              <div className="truncate">{tr.label}</div>
              {tr.detail && <div className="truncate text-[10px] text-slate-400">{tr.detail}</div>}
            </div>
            {tr.selected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--faserf-accent)]" />}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b1220]/95 p-4 text-white shadow-2xl backdrop-blur-2xl">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-bold">Audio & Subtitles</span>
        <button type="button" onClick={onClose} className="text-xs font-semibold text-[var(--faserf-accent)] hover:underline">
          Done
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {renderCol("Audio", audioTracks, audioOffsetMs, onSelectAudio, onAudioOffsetChange)}
        {renderCol("Subtitles", subtitleTracks, subtitleOffsetMs, onSelectSubtitle, onSubtitleOffsetChange)}
      </div>
    </div>
  );
}
