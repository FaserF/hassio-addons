import { useEffect, useState } from "react";
import { Airplay, Cast, Copy, Loader2, Radio, RefreshCw, Speaker, Tv } from "lucide-react";
import { CastDevice, TrackItem, apiFetch } from "../lib/api";
import { ModalSheet } from "../shared/addon_ui";

interface CastModalProps {
  open: boolean;
  onClose: () => void;
  currentTrack: TrackItem | null;
  audioElement: HTMLAudioElement | null;
  onOpenTv: () => void;
  onNotify: (msg: string) => void;
}

type AirPlayAudioElement = HTMLAudioElement & {
  webkitShowPlaybackTargetPicker?: () => void;
  remote?: {
    state?: string;
    prompt?: () => Promise<void>;
  };
};

export function CastModal({
  open,
  onClose,
  currentTrack,
  audioElement,
  onOpenTv,
  onNotify,
}: CastModalProps) {
  const [devices, setDevices] = useState<CastDevice[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [remoteUrl, setRemoteUrl] = useState("");

  const loadDevices = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ devices?: CastDevice[] }>("/api/v1/cast/devices");
      setDevices(res.devices || []);
    } catch {
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setRemoteUrl("");
      void loadDevices();
    }
  }, [open]);

  const el = audioElement as AirPlayAudioElement | null;
  const hasAirPlay = typeof el?.webkitShowPlaybackTargetPicker === "function";
  const hasRemotePlayback = typeof el?.remote?.prompt === "function";

  const castToDevice = async (dev: CastDevice) => {
    setBusyId(dev.id);
    try {
      if (dev.kind === "home_assistant") {
        await apiFetch("/api/v1/cast/ha-play", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            entity_id: dev.id,
            track_url: currentTrack?.streamUrl || "",
            title: currentTrack?.title || "Revera Media Hub",
          }),
        });
      } else {
        await apiFetch("/api/v1/cast/play", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            device_id: dev.id,
            title: currentTrack?.title || "Revera Media Hub",
          }),
        });
      }
      onNotify(`Casting to ${dev.name}`);
      onClose();
    } catch (e) {
      onNotify((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const mintSignedUrl = async () => {
    if (!currentTrack?.streamUrl) {
      onNotify("Play a track first to create a shareable stream URL");
      return;
    }
    try {
      const res = await apiFetch<{ stream_url: string }>("/api/v1/cast/remote-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track_url: currentTrack.streamUrl }),
      });
      setRemoteUrl(res.stream_url);
    } catch (e) {
      onNotify((e as Error).message);
    }
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <Cast className="h-4 w-4 text-[#1ed760]" /> Connect, AirPlay &amp; Cast
        </span>
      }
      subtitle={currentTrack ? `Ready: ${currentTrack.title} · ${currentTrack.artist}` : "Select an output target"}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              if (hasAirPlay && el?.webkitShowPlaybackTargetPicker) {
                el.webkitShowPlaybackTargetPicker();
              } else {
                onNotify("Native AirPlay is available in Safari on iOS/macOS");
              }
            }}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left transition hover:bg-white/[0.12]"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-sky-400">
              <Airplay className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">AirPlay</div>
              <div className="truncate text-[11px] text-white/55">
                {hasAirPlay ? "Open Apple AirPlay picker" : "Safari / iOS / macOS"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={async () => {
              if (hasRemotePlayback && el?.remote?.prompt) {
                try {
                  await el.remote.prompt();
                } catch (e) {
                  onNotify((e as Error).message || "No browser cast targets found");
                }
              } else {
                onNotify("Browser Remote Playback requires Chrome/Edge");
              }
            }}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-left transition hover:bg-white/[0.12]"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/20 text-[#1ed760]">
              <Cast className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">Browser Cast</div>
              <div className="truncate text-[11px] text-white/55">
                {hasRemotePlayback ? "Web Remote Playback" : "Use LAN devices below"}
              </div>
            </div>
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-white/55">
              LAN &amp; Home Assistant Speakers
            </span>
            <button
              type="button"
              onClick={() => void loadDevices()}
              className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80 hover:bg-white/15"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/[0.04] py-6 text-xs text-white/55">
              <Loader2 className="h-4 w-4 animate-spin text-[#1ed760]" /> Scanning Chromecasts &amp; HA media players...
            </div>
          ) : devices.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4 text-center text-xs text-white/55">
              No LAN Chromecast or HA media_player targets discovered. Ensure host networking / mDNS is active or use TV Mode.
            </div>
          ) : (
            <div className="space-y-1.5">
              {devices.map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  disabled={busyId === dev.id}
                  onClick={() => void castToDevice(dev)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.11] disabled:opacity-60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#1ed760]">
                      {dev.kind === "home_assistant" ? <Radio className="h-4 w-4" /> : <Speaker className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">{dev.name}</div>
                      <div className="truncate text-[11px] text-white/50">
                        {dev.kind === "home_assistant" ? "Home Assistant Speaker" : "Chromecast"} · {dev.model || "Ready"}
                      </div>
                    </div>
                  </div>
                  {busyId === dev.id ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1ed760]" />
                  ) : (
                    <span className="shrink-0 rounded-full bg-[#1ed760]/15 px-3 py-1 text-[11px] font-bold text-[#1ed760]">
                      Cast
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenTv();
            }}
            className="flex items-center gap-2 rounded-full bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/30"
          >
            <Tv className="h-3.5 w-3.5" /> Open Android TV / Receiver UI
          </button>
          <button
            type="button"
            onClick={() => void mintSignedUrl()}
            className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/15"
          >
            <Copy className="h-3.5 w-3.5" /> Signed Cast URL
          </button>
        </div>

        {remoteUrl && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-black/50 px-3.5 py-2.5 text-xs">
            <span className="truncate text-white/75">{remoteUrl}</span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(remoteUrl);
                onNotify("Signed stream URL copied");
              }}
              className="shrink-0 rounded-full bg-[#1ed760] px-3 py-1 font-bold text-black"
            >
              Copy
            </button>
          </div>
        )}
      </div>
    </ModalSheet>
  );
}
