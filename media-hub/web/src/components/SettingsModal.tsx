import { Palette, Shield, Sliders, Trash2, Volume2 } from "lucide-react";
import { apiFetch, type UiPrefs } from "../lib/api";
import {
  ModalSheet,
  SettingColorPicker,
  SettingRow,
  SettingSelect,
  SettingSlider,
  SettingToggle,
  SettingsSection,
} from "@faserf/addon-ui";

const ACCENT_PRESETS = ["var(--faserf-accent)", "var(--faserf-info)", "var(--faserf-err)", "var(--faserf-ok)", "var(--faserf-warn)", "oklch(0.62 0.21 300)"];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  prefs: UiPrefs;
  onUpdatePrefs: (patch: Partial<UiPrefs>) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function SettingsModal({ open, onClose, prefs, onUpdatePrefs, onNotify }: SettingsModalProps) {
  const save = (patch: Partial<UiPrefs>) => {
    void onUpdatePrefs(patch)
      .then(() => onNotify("Global setting saved"))
      .catch((err) => onNotify(`Save failed: ${(err as Error).message}`));
  };

  const clearCache = async () => {
    await apiFetch("/api/v1/cache/clear", { method: "POST" });
    onNotify("Server stream cache cleared");
  };

  return (
    <ModalSheet open={open} onClose={onClose} title="Global Runtime Settings">
      <div className="space-y-5">
        <SettingsSection title="Appearance & Glass" icon={<Palette className="h-3.5 w-3.5" />}>
          <SettingRow
            title="Accent Color"
            subtitle="Applies instance-wide across the PWA"
            right={
              <SettingColorPicker
                value={prefs.accent_color}
                presets={ACCENT_PRESETS}
                onChange={(accent_color) => save({ accent_color })}
                ariaLabel="Accent color"
              />
            }
          />
          <SettingRow
            title="AMOLED Pure Black"
            subtitle="True var(--faserf-bg) surfaces for OLED displays"
            right={
              <SettingToggle
                checked={prefs.amoled_mode}
                onChange={(amoled_mode) => save({ amoled_mode })}
                ariaLabel="AMOLED mode"
              />
            }
          />
          <SettingRow
            title="Glass Blur"
            subtitle="Frosted backdrop intensity"
            right={
              <SettingSlider
                value={prefs.glass_blur}
                min={0}
                max={48}
                step={2}
                formatValue={(v) => `${v}px`}
                onChange={(glass_blur) => save({ glass_blur })}
                ariaLabel="Glass blur"
              />
            }
          />
          <SettingRow
            title="Ambient Mesh Backdrop"
            subtitle="Dynamic colors extracted from album artwork"
            right={
              <SettingToggle
                checked={prefs.mesh_backdrop}
                onChange={(mesh_backdrop) => save({ mesh_backdrop })}
                ariaLabel="Ambient mesh backdrop"
              />
            }
          />
          <SettingRow
            title="Layout Density"
            right={
              <SettingSelect
                value={prefs.density}
                options={[
                  { value: "comfortable", label: "Comfortable" },
                  { value: "compact", label: "Compact" },
                ]}
                onChange={(v) => save({ density: v as "comfortable" | "compact" })}
                ariaLabel="Layout density"
              />
            }
          />
          <SettingRow
            title="Animation Intensity"
            subtitle="iOS Liquid Glass spring motion & gestures"
            right={
              <SettingSelect
                value={prefs.animation_intensity || "full"}
                options={[
                  { value: "full", label: "Full (iOS Glass)" },
                  { value: "reduced", label: "Reduced" },
                  { value: "off", label: "Off" },
                ]}
                onChange={(v) => save({ animation_intensity: v as "full" | "reduced" | "off" })}
                ariaLabel="Animation intensity"
              />
            }
          />
          <SettingRow
            title="Language"
            right={
              <SettingSelect
                value={prefs.language}
                options={[
                  { value: "en", label: "English" },
                  { value: "de", label: "Deutsch" },
                ]}
                onChange={(v) => save({ language: v as "en" | "de" })}
                ariaLabel="Language"
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Playback & Audio" icon={<Volume2 className="h-3.5 w-3.5" />}>
          <SettingRow
            title="Stream Format"
            right={
              <SettingSelect
                value={prefs.audio_format}
                options={[
                  { value: "flac", label: "FLAC (Lossless)" },
                  { value: "mp3", label: "MP3" },
                  { value: "pcm", label: "PCM" },
                ]}
                onChange={(audio_format) => save({ audio_format })}
                ariaLabel="Audio format"
              />
            }
          />
          <SettingRow
            title="Bitrate"
            right={
              <SettingSelect
                value={prefs.audio_bitrate}
                options={[
                  { value: "128k", label: "128 kbps" },
                  { value: "192k", label: "192 kbps" },
                  { value: "256k", label: "256 kbps" },
                  { value: "320k", label: "320 kbps" },
                ]}
                onChange={(audio_bitrate) => save({ audio_bitrate })}
                ariaLabel="Audio bitrate"
              />
            }
          />
          <SettingRow
            title="Crossfade"
            right={
              <SettingSlider
                value={prefs.crossfade_s}
                min={0}
                max={12}
                formatValue={(v) => `${v}s`}
                onChange={(crossfade_s) => save({ crossfade_s })}
                ariaLabel="Crossfade seconds"
              />
            }
          />
          <SettingRow
            title="Volume Normalization"
            right={
              <SettingToggle
                checked={prefs.normalize_volume}
                onChange={(normalize_volume) => save({ normalize_volume })}
                ariaLabel="Normalize volume"
              />
            }
          />
          <SettingRow
            title="Gapless Preload"
            right={
              <SettingToggle
                checked={prefs.gapless_preload}
                onChange={(gapless_preload) => save({ gapless_preload })}
                ariaLabel="Gapless preload"
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Extensions & Cache" icon={<Sliders className="h-3.5 w-3.5" />}>
          <SettingRow
            title="Auto-update Plugins"
            subtitle="Checks every 6h unless new permissions are requested"
            right={
              <SettingToggle
                checked={prefs.auto_update_plugins}
                onChange={(auto_update_plugins) => save({ auto_update_plugins })}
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
                onChange={(cache_max_mb) => save({ cache_max_mb })}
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
                onClick={() => void clearCache()}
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
            subtitle="Allow anonymous guest playback without login"
            right={
              <SettingToggle
                checked={prefs.public_guest_mode_enabled}
                onChange={(public_guest_mode_enabled) => save({ public_guest_mode_enabled })}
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
                onChange={(novnc_enabled) => save({ novnc_enabled })}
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
                onChange={(default_deduplication_enabled) => save({ default_deduplication_enabled })}
                ariaLabel="Group session deduplication"
              />
            }
          />
        </SettingsSection>
      </div>
    </ModalSheet>
  );
}
