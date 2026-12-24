import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  LogOut,
  QrCode,
  Sliders,
  Store,
  Tv,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "../lib/api";

export { LauncherStoreRedirectCard as StorePanel, type StoreRepoInfo } from "./LauncherStoreRedirectCard";

interface LinkedProviderStatus {
  connected: boolean;
  display_name?: string;
}

interface ProfileSheetProps {
  open: boolean;
  user: { authenticated?: boolean; display_name?: string; provider?: string; role?: string } | null;
  capabilities: Record<string, unknown>;
  sessionUrl: string;
  onClose: () => void;
  onOpenLogin: () => void;
  onLinkProvider: (provider: "spotify" | "youtube_music") => void;
  onOpenStore: () => void;
  onOpenSettings: () => void;
  onOpenTv: () => void;
  onOpenPassQr: () => void;
  onCreateSession: () => Promise<void>;
  onLogout: () => Promise<void>;
}

const CAPABILITY_LABELS: Record<string, string> = {
  spotify_cdp: "Spotify Bridge",
  ad_mute: "Ad-Mute",
  connect_control: "Connect Control",
};

export function ProfileSheet({
  open,
  user,
  capabilities,
  sessionUrl,
  onClose,
  onOpenLogin,
  onLinkProvider,
  onOpenStore,
  onOpenSettings,
  onOpenTv,
  onOpenPassQr,
  onCreateSession,
  onLogout,
}: ProfileSheetProps) {
  const [providers, setProviders] = useState<{
    spotify?: LinkedProviderStatus;
    youtube_music?: LinkedProviderStatus;
  }>({});
  const [providerError, setProviderError] = useState("");

  useEffect(() => {
    if (!open) return;
    setProviderError("");
    void apiFetch<{ spotify?: LinkedProviderStatus; youtube_music?: LinkedProviderStatus }>("/api/v1/auth/providers")
      .then((res) => setProviders(res || {}))
      .catch((err) => {
        setProviders({});
        setProviderError((err as Error).message || "Could not load linked providers");
      });
  }, [open]);

  if (!open) return null;

  const capPills = Object.entries(CAPABILITY_LABELS).map(([key, label]) => {
    const active = capabilities[key] === "available";
    return { key, label, active };
  });

  const privatePlugins = Array.isArray(capabilities.private_plugins_loaded)
    ? (capabilities.private_plugins_loaded as string[])
    : [];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel gpu-layer w-full max-w-md space-y-4 rounded-t-3xl p-5 sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--faserf-err)] text-base font-bold text-white">
              {(user?.display_name || "R").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="text-base font-bold">{user?.display_name || "Revera Listener"}</div>
              <div className="text-xs text-white/55">
                {user?.provider === "oidc" ? "Home Assistant SSO" : user?.provider || "local"} · {user?.role || "owner"}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full bg-white/10 p-2 text-white/70 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/55">
            Linked Server Media Accounts
          </div>
          {providerError && (
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
              {providerError} — tap a provider below to retry or import a cookie.
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLinkProvider("spotify");
              }}
              className={`flex flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                providers.spotify?.connected
                  ? "bg-[var(--faserf-accent)]/20 text-[var(--faserf-accent)]"
                  : "bg-white/[0.08] text-white hover:bg-white/[0.14]"
              }`}
            >
              <span>{providers.spotify?.connected ? "Spotify Linked" : "Link Spotify"}</span>
              <span className="truncate text-[10px] font-normal text-white/65">
                {providers.spotify?.display_name || "Tap to connect"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLinkProvider("youtube_music");
              }}
              className={`flex flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                providers.youtube_music?.connected
                  ? "bg-[var(--faserf-err)]/20 text-red-200"
                  : "bg-white/[0.08] text-white hover:bg-white/[0.14]"
              }`}
            >
              <span>{providers.youtube_music?.connected ? "YT Music Linked" : "Link YT Music"}</span>
              <span className="truncate text-[10px] font-normal text-white/65">
                {providers.youtube_music?.display_name || "Tap to connect"}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <CheckCircle2 className="h-4 w-4 text-[var(--faserf-accent)]" /> Link Accounts
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenStore();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <Store className="h-4 w-4 text-[var(--faserf-accent)]" /> Launcher Store
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <Sliders className="h-4 w-4 text-amber-400" /> Settings
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenTv();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <Tv className="h-4 w-4 text-purple-400" /> TV / Cast UI
          </button>
          <button
            onClick={() => {
              onClose();
              void onCreateSession();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <Users className="h-4 w-4 text-sky-400" /> Group Session
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenPassQr();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-2.5 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <QrCode className="h-4 w-4 text-white/75" /> PassSender QR
          </button>
        </div>

        {sessionUrl && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 text-xs">
            <span className="truncate text-white/80">{sessionUrl}</span>
            <button
              onClick={() => navigator.clipboard.writeText(sessionUrl)}
              className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--faserf-accent)] px-3 py-1 font-bold text-black"
            >
              <Copy className="h-3 w-3" /> Copy
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {capPills.map((cap) => (
            <span
              key={cap.key}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                cap.active ? "bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]" : "bg-white/[0.07] text-white/45"
              }`}
            >
              {cap.label}: {cap.active ? "Ready" : "Off"}
            </span>
          ))}
          {privatePlugins.length > 0 && (
            <span className="rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] font-medium text-white/70">
              Bridge Plugin Active
            </span>
          )}
        </div>

        <button
          onClick={() => void onLogout()}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );
}
