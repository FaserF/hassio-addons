import { Database, Palette, Sliders, Sparkles, Trash2, Volume2 } from "lucide-react";
import { UiPrefs, apiFetch } from "../lib/api";
import {
  ModalSheet,
  SettingRow,
  SettingSelect,
  SettingsSection,
  SettingToggle,
} from "../shared/addon_ui";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  prefs: UiPrefs;
  onUpdatePrefs: (patch: Partial<UiPrefs>) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function SettingsModal({ open, onClose, prefs, onUpdatePrefs, onNotify }: SettingsModalProps) {
  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#1ed760]" /> Media Hub Settings
        </span>
      }
      subtitle="Audio pipeline, visual theme, fallback providers & cache"
    >
      <div className="space-y-5">
        <SettingsSection title="Audio & Playback" icon={<Volume2 className="h-3.5 w-3.5 text-[#1ed760]" />}>
          <SettingRow
            title="Preferred Stream Format"
            subtitle="Used by server audio pipeline & offline downloads"
            right={
              <SettingSelect
                ariaLabel="Audio format"
                value={prefs.audio_format}
                options={[
                  { value: "flac", label: "FLAC (Lossless)" },
                  { value: "opus", label: "Opus (High Efficiency)" },
                  { value: "aac", label: "AAC" },
                  { value: "mp3", label: "MP3" },
                ]}
                onChange={(v) => void onUpdatePrefs({ audio_format: v })}
              />
            }
          />
          <SettingRow
            title="Target Bitrate"
            subtitle="Applies to lossy transcoding & casting"
            right={
              <SettingSelect
                ariaLabel="Audio bitrate"
                value={prefs.audio_bitrate}
                options={[
                  { value: "320k", label: "320 kbps" },
                  { value: "256k", label: "256 kbps" },
                  { value: "192k", label: "192 kbps" },
                  { value: "128k", label: "128 kbps" },
                ]}
                onChange={(v) => void onUpdatePrefs({ audio_bitrate: v })}
              />
            }
          />
          <SettingRow
            title="Automix Crossfade"
            subtitle="Smooth overlap transition between queued tracks"
            right={
              <SettingSelect
                ariaLabel="Crossfade duration"
                value={String(prefs.crossfade_s)}
                options={[
                  { value: "0", label: "Off" },
                  { value: "2", label: "2s" },
                  { value: "4", label: "4s" },
                  { value: "8", label: "8s" },
                ]}
                onChange={(v) => void onUpdatePrefs({ crossfade_s: Number(v) })}
              />
            }
          />
          <SettingRow
            title="Volume Normalization"
            subtitle="Keep perceived loudness consistent across providers"
            right={
              <SettingToggle
                ariaLabel="Volume normalization"
                checked={prefs.normalize_volume}
                onChange={(v) => void onUpdatePrefs({ normalize_volume: v })}
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Appearance & Effects" icon={<Palette className="h-3.5 w-3.5 text-sky-400" />}>
          <SettingRow
            title="AMOLED Pure Black"
            subtitle="True #000000 background for OLED displays"
            right={
              <SettingToggle
                ariaLabel="AMOLED mode"
                checked={prefs.amoled_mode}
                onChange={(v) => void onUpdatePrefs({ amoled_mode: v })}
              />
            }
          />
        </SettingsSection>

        <SettingsSection title="Providers & Cache" icon={<Sparkles className="h-3.5 w-3.5 text-amber-400" />}>
          <SettingRow
            title="Built-in Fallback Providers"
            subtitle="Use YouTube Music & Deezer Charts automatically when extensions return empty"
            right={
              <SettingToggle
                ariaLabel="Built-in fallback providers"
                checked={prefs.builtin_fallback}
                onChange={(v) => void onUpdatePrefs({ builtin_fallback: v })}
              />
            }
          />
          <SettingRow
            title="Stream & Metadata Cache"
            subtitle="Clear cached audio URLs & home shelf snapshots"
            right={
              <button
                type="button"
                onClick={async () => {
                  try {
                    await apiFetch("/api/v1/cache/clear", { method: "POST" });
                    onNotify("Cache cleared");
                  } catch (e) {
                    onNotify((e as Error).message);
                  }
                }}
                className="flex items-center gap-1.5 rounded-full bg-red-500/20 px-3.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/30"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            }
          />
        </SettingsSection>

        <div className="flex items-center gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[11px] text-white/50">
          <Database className="h-4 w-4 shrink-0 text-[#1ed760]" />
          <span>Changes sync immediately to your Media Hub instance.</span>
        </div>
      </div>
    </ModalSheet>
  );
}
