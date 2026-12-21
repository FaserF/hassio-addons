import { Copy } from "lucide-react";
import type { AuthInfo } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import type { UiPrefs } from "../lib/api";
import { KeyboardShortcutsModal, ModalSheet } from "../shared/addon_ui";
import { CastModal } from "./CastModal";
import { ImmersivePlayer } from "./ImmersivePlayer";
import { ProviderLoginModal } from "./ProviderLoginModal";
import { SettingsModal } from "./SettingsModal";
import { ProfileSheet } from "./StoreAndProfile";
import { TvPairApproveModal } from "./TvLoginGate";

interface AppOverlaysProps {
  auth: AuthInfo | null;
  loginModalOpen: boolean;
  prefs: UiPrefs;
  player: ReturnType<typeof usePlayer>;
  capabilities: Record<string, unknown>;
  immersive: boolean;
  castOpen: boolean;
  settingsOpen: boolean;
  shortcutsOpen: boolean;
  profileOpen: boolean;
  linkProvider: "spotify" | "youtube_music" | null;
  sessionUrl: string;
  passQr: { invite_uri?: string; qr_png_base64?: string } | null;
  tvPairToken: string;
  onSetImmersive: (open: boolean) => void;
  onSetCastOpen: (open: boolean) => void;
  onSetSettingsOpen: (open: boolean) => void;
  onSetShortcutsOpen: (open: boolean) => void;
  onSetProfileOpen: (open: boolean) => void;
  onSetLoginModalOpen: (open: boolean) => void;
  onSetLinkProvider: (provider: "spotify" | "youtube_music" | null) => void;
  onSetSessionUrl: (url: string) => void;
  onSetPassQr: (qr: { invite_uri?: string; qr_png_base64?: string } | null) => void;
  onSetTvMode: (open: boolean) => void;
  onOpenStore: () => void;
  onUpdatePrefs: (updates: Partial<UiPrefs>) => Promise<void>;
  onRefreshAuth: () => Promise<AuthInfo | null>;
  onRefreshData: () => Promise<void>;
  onOpenPassQr: () => Promise<void>;
  onCreateSession: () => Promise<void>;
  onLogout: () => Promise<void>;
  onClearTvPairToken: () => void;
  onNotify: (msg: string) => void;
}

export function AppOverlays({
  auth,
  loginModalOpen,
  prefs,
  player,
  capabilities,
  immersive,
  castOpen,
  settingsOpen,
  shortcutsOpen,
  profileOpen,
  linkProvider,
  sessionUrl,
  passQr,
  tvPairToken,
  onSetImmersive,
  onSetCastOpen,
  onSetSettingsOpen,
  onSetShortcutsOpen,
  onSetProfileOpen,
  onSetLoginModalOpen,
  onSetLinkProvider,
  onSetSessionUrl,
  onSetPassQr,
  onSetTvMode,
  onOpenStore,
  onUpdatePrefs,
  onRefreshAuth,
  onRefreshData,
  onOpenPassQr,
  onCreateSession,
  onLogout,
  onClearTvPairToken,
  onNotify,
}: AppOverlaysProps) {
  return (
    <>
      <ImmersivePlayer
        open={immersive} onClose={() => onSetImmersive(false)}
        track={player.currentTrack} isPlaying={player.playing} colors={player.colors} amoled={prefs.amoled_mode}
        currentTime={player.currentTime} duration={player.duration} volume={player.volume}
        shuffle={player.shuffle} repeat={player.repeat} liked={player.liked}
        onTogglePlay={player.togglePlay} onPrev={player.prevTrack} onNext={player.nextTrack}
        onSeek={player.seek} onVolumeChange={player.setVolume}
        onToggleShuffle={player.toggleShuffle} onToggleRepeat={player.toggleRepeat}
        onToggleLike={() => void player.toggleLike()} onCast={() => onSetCastOpen(true)}
        queue={player.queue} onReorderQueue={player.reorderQueue}
        onSelectTrack={(t) => void player.playTrack(t)} onRemoveQueueItem={player.removeFromQueue}
        lyricsLines={player.lyrics} romanizationLines={player.romanization} trackInfo={player.trackInfo}
      />

      <CastModal
        open={castOpen} onClose={() => onSetCastOpen(false)} currentTrack={player.currentTrack}
        audioElement={player.audioElement} onOpenTv={() => onSetTvMode(true)} onNotify={onNotify}
      />
      <SettingsModal open={settingsOpen} onClose={() => onSetSettingsOpen(false)} prefs={prefs} onUpdatePrefs={onUpdatePrefs} onNotify={onNotify} />
      <ProviderLoginModal
        open={loginModalOpen} guestEnabled={Boolean(auth?.public_guest_mode_enabled)}
        isAuthenticated={Boolean(auth?.authenticated)} initialProvider={linkProvider} oidc={auth?.oidc}
        onClose={() => { onSetLoginModalOpen(false); onSetLinkProvider(null); }}
        onAuthenticated={async () => { onSetLinkProvider(null); await onRefreshAuth(); await onRefreshData(); }}
        onShowPassQr={() => void onOpenPassQr()}
      />
      <ProfileSheet
        open={profileOpen}
        user={auth ? { display_name: auth.display_name, provider: auth.provider, role: auth.role } : null}
        capabilities={capabilities} sessionUrl={sessionUrl}
        onClose={() => onSetProfileOpen(false)}
        onOpenLogin={() => { onSetProfileOpen(false); onSetLinkProvider(null); onSetLoginModalOpen(true); }}
        onLinkProvider={(p) => { onSetProfileOpen(false); onSetLinkProvider(p); onSetLoginModalOpen(true); }}
        onOpenStore={() => { onSetProfileOpen(false); onOpenStore(); }}
        onOpenSettings={() => { onSetProfileOpen(false); onSetSettingsOpen(true); }}
        onOpenTv={() => { onSetProfileOpen(false); onSetTvMode(true); }}
        onOpenPassQr={() => void onOpenPassQr()} onCreateSession={onCreateSession} onLogout={onLogout}
      />

      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onClose={() => onSetShortcutsOpen(false)}
        shortcuts={[
          { keys: ["Space"], description: "Play / Pause", group: "Playback" },
          { keys: ["N", "P"], description: "Next / Previous Track", group: "Playback" },
          { keys: ["M"], description: "Mute / Unmute", group: "Playback" },
          { keys: ["/"], description: "Open Search", group: "Navigation" },
          { keys: ["?"], description: "Toggle Keyboard Shortcuts", group: "General" },
        ]}
      />

      <ModalSheet open={Boolean(sessionUrl)} onClose={() => onSetSessionUrl("")} title="Group Session Share Link">
        <div className="space-y-3">
          <div className="break-all rounded-xl bg-white/10 p-3 font-mono text-xs">{sessionUrl}</div>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(sessionUrl); onNotify("Link copied"); }} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--revera-accent)] py-2.5 text-sm font-bold text-black">
            <Copy className="h-4 w-4" /> Copy Link
          </button>
        </div>
      </ModalSheet>
      <ModalSheet open={Boolean(passQr)} onClose={() => onSetPassQr(null)} title="Mobile QR Pair">
        <div className="flex flex-col items-center gap-3 text-center">
          {passQr?.qr_png_base64 && <img src={`data:image/png;base64,${passQr.qr_png_base64}`} alt="QR Pair" className="h-52 w-52 rounded-2xl bg-white p-2" />}
          <p className="text-xs text-white/70">Scan with the Revera Android app to transfer session cookies and extensions.</p>
        </div>
      </ModalSheet>
      {auth?.authenticated && tvPairToken && (
        <TvPairApproveModal token={tvPairToken} displayName={auth.display_name || auth.provider || "Owner"} onApproved={() => { onClearTvPairToken(); onNotify("TV signed in!"); }} onCancel={onClearTvPairToken} />
      )}
    </>
  );
}
