import { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Settings2,
  Sliders,
  Store,
  Tv,
  Users,
  X,
} from "lucide-react";
import { AvailableExtension, ExtensionSummary, apiFetch } from "../lib/api";
import { ModalSheet } from "../shared/addon_ui";

const RECOMMENDED_REPOS = [
  { label: "Melzo-Extension", url: "https://github.com/prakha194/Melzo-Extension" },
  { label: "scadify-soundcloud", url: "https://github.com/TScadden/scadify-soundcloud" },
  { label: "solid-source-myspoti", url: "https://gitlab.com/solidsnakeater/solid-source-myspoti" },
  { label: "lossless-flac-myspoti", url: "https://gitlab.com/solidsnakeater/lossless-flac-myspoti" },
  { label: "youtubemusic-myspoti", url: "https://gitlab.com/solidsnakeater/youtubemusic-myspoti" },
  { label: "orpheon-fresh-home", url: "https://github.com/VanshBhardwaj24/orpheon-fresh-home" },
  { label: "ha-revera", url: "https://raw.githubusercontent.com/FaserF/ha-revera/main/revera_extensions/index.json" },
];

interface StorePanelProps {
  extensions: ExtensionSummary[];
  availableExtensions?: AvailableExtension[];
  repos: string[];
  onRefresh: () => void;
  onAddRepo: (url: string) => Promise<void>;
  onUploadZip: (file: File) => Promise<void>;
  onInstallExtension?: (id: string) => Promise<void>;
  onToggleExtension: (id: string, enabled: boolean) => Promise<void>;
  onApproveUpdate: (id: string) => Promise<void>;
  onMoveExtension?: (id: string, delta: -1 | 1) => Promise<void>;
}

export function StorePanel({
  extensions,
  availableExtensions = [],
  repos,
  onRefresh,
  onAddRepo,
  onUploadZip,
  onInstallExtension,
  onToggleExtension,
  onApproveUpdate,
  onMoveExtension,
}: StorePanelProps) {
  const [repoInput, setRepoInput] = useState("");
  const [extSettingsModal, setExtSettingsModal] = useState<{
    id: string;
    name: string;
    settings: Record<string, unknown>;
    schema: { key?: string; name?: string; title?: string; type?: string; default?: unknown }[];
  } | null>(null);

  const openExtSettings = async (ext: ExtensionSummary) => {
    try {
      const res = await apiFetch<{
        id: string;
        name: string;
        settings: Record<string, unknown>;
        schema: { key?: string; name?: string; title?: string; type?: string; default?: unknown }[];
      }>(`/api/v1/extensions/${ext.id}/settings`);
      setExtSettingsModal(res);
    } catch {
      setExtSettingsModal({ id: ext.id, name: ext.name, settings: {}, schema: [] });
    }
  };

  const saveExtSettings = async () => {
    if (!extSettingsModal) return;
    await apiFetch(`/api/v1/extensions/${extSettingsModal.id}/settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: extSettingsModal.settings }),
    });
    setExtSettingsModal(null);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="glass-panel space-y-3 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Store className="h-4 w-4 text-[#1ed760]" /> Revera Extension Store
          </h3>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15"
          >
            <RefreshCw className="h-3 w-3" /> Sync
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="Add index.json repo URL..."
            className="min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40"
          />
          <button
            onClick={async () => {
              if (!repoInput.trim()) return;
              await onAddRepo(repoInput.trim());
              setRepoInput("");
            }}
            className="rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black"
          >
            Add Repo
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15">
            <Download className="h-3.5 w-3.5" /> .zip
            <input
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onUploadZip(f);
              }}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {RECOMMENDED_REPOS.filter((r) => !repos.includes(r.url)).map((rec) => (
            <button
              key={rec.url}
              type="button"
              onClick={() => void onAddRepo(rec.url)}
              className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/75 hover:bg-white/10"
            >
              <Plus className="h-2.5 w-2.5 text-[#1ed760]" /> {rec.label}
            </button>
          ))}
        </div>
        {repos.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {repos.map((r) => (
              <span key={r} className="rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] text-white/60">
                {r}
              </span>
            ))}
          </div>
        )}
      </div>

      {availableExtensions.length > 0 && onInstallExtension && (
        <div className="space-y-2">
          <div className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">
            Available from Repos ({availableExtensions.length})
          </div>
          {availableExtensions.map((item) => (
            <div key={item.id} className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="truncate">{item.name}</span>
                  <span className="text-[11px] text-white/45">v{item.version}</span>
                </div>
                <div className="truncate text-xs text-white/50">
                  by {item.author} {item.description ? `· ${item.description}` : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void onInstallExtension(item.id)}
                className="shrink-0 rounded-full bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black hover:brightness-105"
              >
                Install
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2.5">
        {extensions.map((ext, idx) => (
          <div key={ext.id} className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span className="truncate">{ext.name}</span>
                <span className="text-[11px] text-white/45">v{ext.version}</span>
                {ext.private && (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300">Private</span>
                )}
              </div>
              <div className="text-xs text-white/50">by {ext.author}</div>
              {ext.error_count > 0 && (
                <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-300">
                  <AlertTriangle className="h-3 w-3" /> Errors: {ext.error_count}/3 ({ext.last_error})
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Extension settings"
                onClick={() => void openExtSettings(ext)}
                className="rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15"
              >
                <Settings2 className="h-3.5 w-3.5" />
              </button>
              {onMoveExtension && (
                <>
                  <button
                    type="button"
                    aria-label="Move priority up"
                    disabled={idx === 0}
                    onClick={() => void onMoveExtension(ext.id, -1)}
                    className="rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move priority down"
                    disabled={idx === extensions.length - 1}
                    onClick={() => void onMoveExtension(ext.id, 1)}
                    className="rounded-full bg-white/[0.08] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              {ext.pending_update && (
                <button
                  onClick={() => void onApproveUpdate(ext.id)}
                  className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black"
                >
                  Approve v{ext.pending_update.version}
                </button>
              )}
              <button
                onClick={() => void onToggleExtension(ext.id, !ext.enabled)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  ext.enabled ? "bg-[#1ed760] text-black" : "bg-white/10 text-white/75"
                }`}
              >
                {ext.enabled ? "Enabled" : "Disabled"}
              </button>
            </div>
          </div>
        ))}
      </div>
      <ModalSheet
        open={Boolean(extSettingsModal)}
        onClose={() => setExtSettingsModal(null)}
        title={extSettingsModal ? `${extSettingsModal.name} Settings` : "Extension Settings"}
      >
        {extSettingsModal && (
          <div className="space-y-4">
            {extSettingsModal.schema.length === 0 ? (
              <p className="text-xs text-white/60">
                This extension does not declare configurable schema fields.
              </p>
            ) : (
              extSettingsModal.schema.map((field, i) => {
                const k = String(field.key || field.name || `opt_${i}`);
                const label = String(field.title || field.name || k);
                const val = extSettingsModal.settings[k] ?? field.default ?? "";
                return (
                  <div key={k} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-white/80">{label}</label>
                    <input
                      value={String(val)}
                      onChange={(e) =>
                        setExtSettingsModal((prev) =>
                          prev ? { ...prev, settings: { ...prev.settings, [k]: e.target.value } } : prev
                        )
                      }
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-[#1ed760]"
                    />
                  </div>
                );
              })
            )}
            <button
              type="button"
              onClick={() => void saveExtSettings()}
              className="w-full rounded-full bg-[#1ed760] py-2.5 text-xs font-bold text-black"
            >
              Save Extension Settings
            </button>
          </div>
        )}
      </ModalSheet>
    </div>
  );
}

interface ProfileSheetProps {
  open: boolean;
  user: { authenticated?: boolean; display_name?: string; provider?: string; role?: string } | null;
  capabilities: Record<string, unknown>;
  sessionUrl: string;
  onClose: () => void;
  onOpenLogin: () => void;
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
  onOpenStore,
  onOpenSettings,
  onOpenTv,
  onOpenPassQr,
  onCreateSession,
  onLogout,
}: ProfileSheetProps) {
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
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[#f43f72] text-base font-bold text-white">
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

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <CheckCircle2 className="h-4 w-4 text-[#1ed760]" /> Switch Account
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenStore();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.08] px-3 py-3 text-xs font-semibold hover:bg-white/[0.14]"
          >
            <Store className="h-4 w-4 text-[#1ed760]" /> Extension Store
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
              className="flex shrink-0 items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black"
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
                cap.active ? "bg-[#1ed760]/15 text-[#1ed760]" : "bg-white/[0.07] text-white/45"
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
