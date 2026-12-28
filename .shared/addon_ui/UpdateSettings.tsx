import type { UpdateChannel, UpdateSettings as UpdateSettingsModel } from "@faserf/update-client";

export interface UpdateSettingsProps {
  settings: UpdateSettingsModel;
  onChange: (patch: Partial<UpdateSettingsModel>) => void;
  disabled?: boolean;
}

export function UpdateSettings({ settings, onChange, disabled = false }: UpdateSettingsProps) {
  return (
    <div className="space-y-3 rounded-xl border border-[var(--faserf-border)] bg-white/[0.03] p-4 text-sm text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold">Release Channel</div>
          <div className="text-xs text-white/55">Beta users also receive newer stable releases.</div>
        </div>
        <select
          aria-label="Release channel"
          disabled={disabled}
          value={settings.channel}
          onChange={(e) => onChange({ channel: e.target.value as UpdateChannel })}
          className="rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white"
        >
          <option value="stable">Stable</option>
          <option value="beta">Beta</option>
          <option value="dev">Dev</option>
        </select>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold">Update Mode</div>
          <div className="text-xs text-white/55">How updates are handled after discovery.</div>
        </div>
        <select
          aria-label="Update mode"
          disabled={disabled}
          value={settings.auto_mode}
          onChange={(e) =>
            onChange({ auto_mode: e.target.value as UpdateSettingsModel["auto_mode"] })
          }
          className="rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white"
        >
          <option value="check_only">Check only</option>
          <option value="supervisor">Supervisor update</option>
          <option value="off">Off</option>
        </select>
      </div>

      {settings.skip_version && (
        <div className="flex items-center justify-between gap-3 border-t border-[var(--faserf-border)] pt-2 text-xs text-white/70">
          <span>Skipped version: {settings.skip_version}</span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange({ skip_version: null })}
            className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white hover:bg-white/15"
          >
            Clear skip
          </button>
        </div>
      )}
    </div>
  );
}
