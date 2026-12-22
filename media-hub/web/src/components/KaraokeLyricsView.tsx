export interface KaraokeLine {
  start_ms: number;
  end_ms: number;
  original: string;
  romanization?: string;
  translation?: string;
}

export interface KaraokeLyricsViewProps {
  lines: ReadonlyArray<KaraokeLine>;
  positionMs: number;
  offsetMs?: number;
  showRomanization?: boolean;
  showTranslation?: boolean;
  onSeekMs?: (ms: number) => void;
}

export function KaraokeLyricsView({
  lines,
  positionMs,
  offsetMs = 0,
  showRomanization = true,
  showTranslation = true,
  onSeekMs,
}: KaraokeLyricsViewProps) {
  const effectivePos = positionMs + offsetMs;

  return (
    <div className="flex flex-col gap-4 px-2 py-4">
      {lines.map((line, idx) => {
        const active = effectivePos >= line.start_ms && effectivePos < line.end_ms;
        return (
          <button
            key={`${line.start_ms}-${idx}`}
            type="button"
            onClick={() => onSeekMs?.(line.start_ms)}
            className={`text-left transition-all duration-300 ${
              active
                ? "scale-[1.02] text-[var(--faserf-text)] opacity-100 drop-shadow-[0_0_16px_var(--faserf-accent-glow)]"
                : "text-[var(--faserf-text-muted)] opacity-55 hover:opacity-85"
            }`}
          >
            <div className="text-lg font-bold leading-snug sm:text-2xl">{line.original}</div>
            {showRomanization && line.romanization && (
              <div className="mt-0.5 text-xs font-medium tracking-wide text-[var(--faserf-accent-text)]">
                {line.romanization}
              </div>
            )}
            {showTranslation && line.translation && (
              <div className="mt-0.5 text-xs text-[var(--faserf-text-subtle)]">{line.translation}</div>
            )}
          </button>
        );
      })}
    </div>
  );
}
