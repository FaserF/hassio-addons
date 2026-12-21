import { useEffect, useState, type ReactNode } from "react";
import {
  CheckCircle2,
  Palette,
  Puzzle,
  QrCode,
  Shield,
  Sliders,
  Trash2,
  UserCheck,
  Volume2,
} from "lucide-react";
import type { AuthInfo } from "../context/AuthContext";
import { apiFetch, type AvailableExtension, type ExtensionSummary, type UiPrefs } from "../lib/api";
import {
  SettingColorPicker,
  SettingRow,
  SettingSelect,
  SettingSlider,
  SettingToggle,
  SettingsSection,
} from "../shared/addon_ui";
import { ExtensionStorePanel, type StoreRepoInfo } from "./ExtensionStorePanel";

export type SettingsSubTab = "appearance" | "playback" | "accounts" | "store" | "system";

const ACCENT_PRESETS = ["#1ed760", "#4f46e5", "#f43f72", "#0ea5e9", "#f59e0b", "#a855f7"];

interface LinkedProviderStatus {
  connected: boolean;
  display_name?: string;
}

interface SettingsViewProps {
  initialTab?: SettingsSubTab;
  prefs: UiPrefs;
  auth: AuthInfo | null;
  extensions: ExtensionSummary[];
  availableExtensions: AvailableExtension[];
  repos: (string | StoreRepoInfo)[];
  onUpdatePrefs: (patch: Partial<UiPrefs>) => Promise<void>;
  onRefreshData: () => Promise<void>;
  onLinkProvider: (provider: "spotify" | "youtube_music") => void;
  onOpenLogin: () => void;
  onOpenPassQr: () => void;
  onNotify: (msg: string) => void;
}

const SUB_TABS: Array<{ id: SettingsSubTab; label: string; icon: ReactNode }> = [
  { id: "appearance", label: "Appearance", icon: <Palette className="h-3.5 w-3.5" /> },
  { id: "playback", label: "Playback", icon: <Volume2 className="h-3.5 w-3.5" /> },
  { id: "accounts", label: "Accounts", icon: <UserCheck className="h-3.5 w-3.5" /> },
  { id: "store", label: "Store & Plugins", icon: <Puzzle className="h-3.5 w-3.5" /> },
  { id: "system", label: "System", icon: <Shield className="h-3.5 w-3.5" /> },
];

export function SettingsView({
  initialTab = "appearance",
  prefs,
  auth,
  extensions,
  availableExtensions,
  repos,
  onUpdatePrefs,
  onRefreshData,
  onLinkProvider,
  onOpenLogin,
  onOpenPassQr,
  onNotify,
}: SettingsViewProps) {
  const [subTab, setSubTab] = useState<SettingsSubTab>(initialTab);
  const [providers, setProviders] = useState<{
    spotify?: LinkedProviderStatus;
    youtube_music?: LinkedProviderStatus;
  }>({});
  const [providerError, setProviderError] = useState("");

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (subTab !== "accounts") return;
    setProviderError("");
    void apiFetch<{ spotify?: LinkedProviderStatus; youtube_music?: LinkedProviderStatus }>("/api/v1/auth/providers")
      .then((res) => setProviders(res || {}))
      .catch((err) => setProviderError((err as Error).message || "Could not check linked accounts"));
  }, [subTab]);

  const save = (patch: Partial<UiPrefs>) => {
    void onUpdatePrefs(patch)
      .then(() => onNotify("Setting saved"))
      .catch((err) => onNotify(`Save failed: ${(err as Error).message}`));
  };

  const clearCache = async () => {
    try {
      await apiFetch("/api/v1/cache/clear", { method: "POST" });
      onNotify("Server stream cache cleared");
    } catch (err) {
      onNotify(`Cache clear failed: ${(err as Error).message}`);
    }
  };

  const pendingUpdateCount = extensions.filter((e) => Boolean(e.pending_update)).length;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs text-white/55">Manage appearance, playback, linked accounts, plugins &amp; system</p>
        </div>
      </div>

      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
        {SUB_TABS.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active ? "bg-white text-black shadow-sm" : "text-white/70 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.id === "store" && pendingUpdateCount > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-black">
                  {pendingUpdateCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {subTab === "appearance" && (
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
            subtitle="True #000000 surfaces for OLED displays"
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
      )}

      {subTab === "playback" && (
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
      )}

      {subTab === "accounts" && (
        <div className="space-y-4">
          <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <div className="text-sm font-bold">{auth?.display_name || "Revera Listener"}</div>
              <div className="text-xs text-white/55">
                {auth?.provider === "oidc" ? "Home Assistant SSO" : auth?.provider || "local"} · {auth?.role || "owner"}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold hover:bg-white/15"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1ed760]" /> Link Accounts
              </button>
              <button
                type="button"
                onClick={onOpenPassQr}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold hover:bg-white/15"
              >
                <QrCode className="h-3.5 w-3.5" /> QR Pair
              </button>
            </div>
          </div>

          {providerError && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
              {providerError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onLinkProvider("spotify")}
              className={`glass-panel flex flex-col items-start gap-1 rounded-2xl p-4 text-left transition hover:bg-white/[0.08] ${
                providers.spotify?.connected ? "border-[#1ed760]/40" : ""
              }`}
            >
              <span className="text-sm font-bold text-[#1ed760]">
                {providers.spotify?.connected ? "Spotify Linked" : "Connect Spotify"}
              </span>
              <span className="text-xs text-white/60">
                {providers.spotify?.display_name || "Browser stream or instant sp_dc cookie"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onLinkProvider("youtube_music")}
              className={`glass-panel flex flex-col items-start gap-1 rounded-2xl p-4 text-left transition hover:bg-white/[0.08] ${
                providers.youtube_music?.connected ? "border-red-400/40" : ""
              }`}
            >
              <span className="text-sm font-bold text-red-300">
                {providers.youtube_music?.connected ? "YouTube Music Linked" : "Connect YouTube Music"}
              </span>
              <span className="text-xs text-white/60">
                {providers.youtube_music?.display_name || "Browser stream or SAPISID cookie"}
              </span>
            </button>
          </div>
        </div>
      )}

      {subTab === "store" && (
        <ExtensionStorePanel
          extensions={extensions}
          availableExtensions={availableExtensions}
          repos={repos}
          onRefresh={() => void onRefreshData()}
          onAddRepo={async (url) => {
            await apiFetch("/api/v1/extensions/repos", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ url }),
            });
            onNotify("Repository synced");
            await onRefreshData();
          }}
          onUploadZip={async (file) => {
            const fd = new FormData();
            fd.append("file", file);
            await apiFetch("/api/v1/extensions/upload", { method: "POST", body: fd });
            onNotify("Extension installed");
            await onRefreshData();
          }}
          onInstallExtension={async (id) => {
            await apiFetch("/api/v1/extensions/install", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id }),
            });
            onNotify(`Installed ${id}`);
            await onRefreshData();
          }}
          onToggleExtension={async (id, enabled) => {
            await apiFetch(`/api/v1/extensions/${id}/toggle?enabled=${enabled}`, { method: "POST" });
            await onRefreshData();
          }}
          onApproveUpdate={async (id) => {
            await apiFetch(`/api/v1/extensions/${id}/approve-update`, { method: "POST" });
            onNotify("Extension updated");
            await onRefreshData();
          }}
          onSkipUpdate={async (id) => {
            await apiFetch(`/api/v1/extensions/${id}/skip-update`, { method: "POST" });
            onNotify("Update skipped");
            await onRefreshData();
          }}
          onToggleAutoUpdate={async (id, enabled) => {
            await apiFetch(`/api/v1/extensions/${id}/auto-update?enabled=${enabled}`, { method: "POST" });
            onNotify(enabled ? "Auto-update enabled" : "Auto-update disabled");
            await onRefreshData();
          }}
        />
      )}

      {subTab === "system" && (
        <div className="space-y-4">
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
              subtitle="Auto-enabled when YouTube/SoundCloud plugins are active"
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
      )}
    </div>
  );
}
