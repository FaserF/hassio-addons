import { useEffect, useState } from "react";
import { Download, RefreshCw, Shield, Sliders, Trash2 } from "lucide-react";
import type { UiPrefs } from "../lib/api";
import {
  SettingRow,
  SettingSlider,
  SettingToggle,
  SettingsSection,
} from "@faserf/addon-ui";

interface NativeUpdateStatus {
  current_version?: string;
  latest_version?: string;
  status?: string;
  auto_update_enabled?: boolean;
  interval_hours?: number;
  last_check_ms?: number;
  error?: string;
}

interface ReveraNativeUpdater {
  checkAppUpdate?: () => void;
  installAppUpdate?: () => void;
  getAppUpdateStatus?: () => string;
  setAutoUpdate?: (enabled: boolean, intervalHours: number) => void;
}

function getNativeUpdater(): ReveraNativeUpdater | null {
  if (typeof window === "undefined") return null;
  const bridge = (window as unknown as { ReveraNative?: ReveraNativeUpdater }).ReveraNative;
  return bridge && typeof bridge.getAppUpdateStatus === "function" ? bridge : null;
}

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
  const [nativeStatus, setNativeStatus] = useState<NativeUpdateStatus | null>(null);
  const native = getNativeUpdater();

  const refreshNativeStatus = () => {
    if (!native?.getAppUpdateStatus) return;
    try {
      setNativeStatus(JSON.parse(native.getAppUpdateStatus()) as NativeUpdateStatus);
    } catch {
      setNativeStatus(null);
    }
  };

  useEffect(() => {
    refreshNativeStatus();
  }, []);

  const hasUpdate = nativeStatus?.status === "update_available";

  return (
    <div className="space-y-4">
      {native && (
        <SettingsSection title="Android App Updates" icon={<Download className="h-3.5 w-3.5" />}>
          <SettingRow
            title="Auto-update silently daily"
            subtitle={`Installed v${nativeStatus?.current_version || "?"} · Status: ${nativeStatus?.status || "idle"}${nativeStatus?.latest_version ? ` · Latest: ${nativeStatus.latest_version}` : ""}`}
            right={
              <SettingToggle
                checked={Boolean(nativeStatus?.auto_update_enabled ?? true)}
                onChange={(enabled) => {
                  native.setAutoUpdate?.(enabled, nativeStatus?.interval_hours || 24);
                  refreshNativeStatus();
                }}
                ariaLabel="Auto-update Android app daily"
              />
            }
          />
          <SettingRow
            title={hasUpdate ? `Update to ${nativeStatus?.latest_version}` : "Check GitHub Releases"}
            subtitle={nativeStatus?.error || "Checks FaserF/ha-smarthome-launcher every 24 hours automatically"}
            right={
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    native.checkAppUpdate?.();
                    window.setTimeout(refreshNativeStatus, 1800);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Check
                </button>
                {hasUpdate && (
                  <button
                    type="button"
                    onClick={() => {
                      native.installAppUpdate?.();
                      window.setTimeout(refreshNativeStatus, 1800);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--faserf-accent)] px-3 py-1.5 text-xs font-bold text-black hover:brightness-105"
                  >
                    <Download className="h-3.5 w-3.5" /> Update Now
                  </button>
                )}
              </div>
            }
          />
        </SettingsSection>
      )}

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
