import { Shield, Sliders, Trash2 } from "lucide-react";
import type { UiPrefs } from "../lib/api";
import {
  SettingRow,
  SettingSlider,
  SettingToggle,
  SettingsSection,
} from "../shared/addon_ui";

interface SettingsSystemTabProps {
  prefs: UiPrefs;
  onSave: (patch: Partial<UiPrefs>) => void;
  onClearCache: () => void;
}

export function SettingsSystemTab({
  prefs,
  onSave,
  onClearCache,
}: SettingsSystemTabProps) {
  return (
    <div className="space-y-4">
      <SettingsSection title="Extensions & Cache" icon={<Sliders className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Auto-update Plugins"
          subtitle="Checks every 6h unless new permissions are requested"
          right={
            <SettingToggle
              checked={prefs.auto_update_plugins}
              onChange={(auto_update_plugins) => onSave({ auto_update_plugins })}
              ariaLabel="Auto-update plugins"
            />
          }
        />
        <SettingRow
          title="Cache Max Size"
          right={
            <SettingSlider
              value={prefs.cache_max_mb}
              min={64}
              max={4096}
              step={64}
              formatValue={(v) => `${v} MB`}
              onChange={(cache_max_mb) => onSave({ cache_max_mb })}
              ariaLabel="Cache max size"
            />
          }
        />
        <SettingRow
          title="Clear Server Cache"
          subtitle="Removes cached stream metadata entries"
          right={
            <button
              type="button"
              onClick={onClearCache}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          }
        />
      </SettingsSection>

      <SettingsSection title="Access & System" icon={<Shield className="h-3.5 w-3.5" />}>
        <SettingRow
          title="Public Guest Mode"
          subtitle="Auto-enabled when YouTube/SoundCloud plugins are active"
          right={
            <SettingToggle
              checked={prefs.public_guest_mode_enabled}
              onChange={(public_guest_mode_enabled) => onSave({ public_guest_mode_enabled })}
              ariaLabel="Public guest mode"
            />
          }
        />
        <SettingRow
          title="noVNC Browser Setup"
          subtitle="Interactive Chromium login behind Ingress"
          right={
            <SettingToggle
              checked={prefs.novnc_enabled}
              onChange={(novnc_enabled) => onSave({ novnc_enabled })}
              ariaLabel="noVNC enabled"
            />
          }
        />
        <SettingRow
          title="Group Session Deduplication"
          subtitle="Merge duplicate tracks and vote-boost requests"
          right={
            <SettingToggle
              checked={prefs.default_deduplication_enabled}
              onChange={(default_deduplication_enabled) =>
                onSave({ default_deduplication_enabled })
              }
              ariaLabel="Group session deduplication"
            />
          }
        />
      </SettingsSection>
    </div>
  );
}
