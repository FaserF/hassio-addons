import { EQ_FREQUENCIES_HZ, EQ_PRESETS, type AudioLabConfig, type LoudnessTargetLufs } from "../audio/audioLabEngine";
import type { SignalPathReport } from "../audio/spectralCheck";

export interface AudioLabPanelProps {
  config: AudioLabConfig;
  onChange: (next: AudioLabConfig) => void;
  onApplyPreset: (preset: string) => void;
}

export function AudioLabPanel({ config, onChange, onApplyPreset }: AudioLabPanelProps) {
  return (
    <section className="faserf-glass-refractive flex flex-col gap-4 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[var(--faserf-text)]">Audio Lab DSP</h3>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(EQ_PRESETS).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-2.5 py-1 text-[11px] font-medium capitalize text-[var(--faserf-text)] hover:border-[var(--faserf-accent)]"
            >
              {preset.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {config.eqBands.map((band, idx) => (
          <label key={EQ_FREQUENCIES_HZ[idx]} className="flex flex-col items-center gap-1 text-[10px] text-[var(--faserf-text-muted)]">
            <span className="faserf-tabular">{band.gainDb > 0 ? `+${band.gainDb}` : band.gainDb}</span>
            <input
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={band.gainDb}
              onChange={(e) => {
                const eqBands = config.eqBands.map((b, i) =>
                  i === idx ? { ...b, gainDb: Number(e.target.value) } : b,
                );
                onChange({ ...config, eqBands });
              }}
              className="h-20 w-4 cursor-pointer accent-[var(--faserf-accent)] [writing-mode:vertical-lr] [direction:rtl]"
            />
            <span className="faserf-tabular">
              {band.frequencyHz >= 1000 ? `${band.frequencyHz / 1000}k` : Math.round(band.frequencyHz)}
            </span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-[var(--faserf-border)] pt-3 text-xs">
        <label className="flex items-center gap-2 text-[var(--faserf-text-muted)]">
          <span>Loudness</span>
          <select
            value={config.loudnessTargetLufs}
            onChange={(e) => onChange({ ...config, loudnessTargetLufs: Number(e.target.value) as LoudnessTargetLufs })}
            className="faserf-tabular rounded-lg border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-2 py-1 text-[var(--faserf-text)]"
          >
            <option value={-18}>-18 LUFS</option>
            <option value={-14}>-14 LUFS</option>
            <option value={-11}>-11 LUFS</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-[var(--faserf-text-muted)]">
          <span>Speed</span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={config.speedRate}
            onChange={(e) => onChange({ ...config, speedRate: Number(e.target.value) })}
            className="accent-[var(--faserf-accent)]"
          />
          <span className="faserf-tabular w-10 text-[var(--faserf-text)]">{config.speedRate.toFixed(2)}x</span>
        </label>
      </div>
    </section>
  );
}

export function SignalPathBadge({ report }: { report: SignalPathReport }) {
  const tone =
    report.verdict === "lossless_verified" || report.verdict === "high_res_verified"
      ? "border-[var(--faserf-ok)]/40 bg-[var(--faserf-ok-soft)] text-[var(--faserf-ok)]"
      : report.verdict === "upsampled_lossy_warning"
        ? "border-[var(--faserf-warn)]/40 bg-[var(--faserf-warn-soft)] text-[var(--faserf-warn)]"
        : "border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] text-[var(--faserf-text-muted)]";

  return (
    <span className={`faserf-tabular inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {report.label}
    </span>
  );
}
