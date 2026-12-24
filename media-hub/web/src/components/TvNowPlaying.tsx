// @allow-responsive-stacking
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Cast,
  Heart,
  ListMusic,
  Mic2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { BASE, CastDevice, TrackItem, apiFetch } from "../lib/api";
import { MeshBackdrop } from "./MeshBackdrop";

interface TvNowPlayingProps {
  track: TrackItem | null;
  isPlaying: boolean;
  colors: [string, string, string];
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: boolean;
  liked: boolean;
  lyrics: string[];
  queue: TrackItem[];
  onBack: () => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (s: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: () => void;
  onSelectTrack: (track: TrackItem) => void;
}

type SideTab = "lyrics" | "queue" | "devices";

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function TvNowPlaying({
  track,
  isPlaying,
  colors,
  currentTime,
  duration,
  shuffle,
  repeat,
  liked,
  lyrics,
  queue,
  onBack,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onSelectTrack,
}: TvNowPlayingProps) {
  const [sideTab, setSideTab] = useState<SideTab>("lyrics");
  const [devices, setDevices] = useState<CastDevice[]>([]);
  const activeLyricRef = useRef<HTMLParagraphElement | null>(null);

  const activeIdx = lyrics.length
    ? Math.min(lyrics.length - 1, Math.floor(duration > 0 ? (currentTime / duration) * lyrics.length : currentTime / 4))
    : 0;

  useEffect(() => {
    if (sideTab === "lyrics" && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [sideTab, activeIdx]);

  useEffect(() => {
    if (sideTab !== "devices") return;
    void apiFetch<{ devices?: CastDevice[] }>("/api/v1/cast/devices")
      .then((res) => setDevices(res.devices || []))
      .catch(() => setDevices([]));
  }, [sideTab]);

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative flex min-h-[82vh] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-black/75 p-8">
      <MeshBackdrop colors={colors} amoled={false} />

      <div className="relative z-10 flex items-center justify-between">
        <button
          data-tv-focusable="true"
          onClick={onBack}
          className="tv-focus glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          {(
            [
              ["lyrics", "Lyrics", Mic2],
              ["queue", "Queue", ListMusic],
              ["devices", "Connect", Cast],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              data-tv-focusable="true"
              onClick={() => setSideTab(id)}
              className={`tv-focus flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                sideTab === id ? "bg-white text-black" : "bg-white/10 text-white/80 hover:bg-white/15"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-10 my-6 grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="flex flex-col items-center text-center lg:col-span-6">
          <div className="relative">
            <div
              className={`pointer-events-none absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl ${
                isPlaying ? "faserf-ambient-glow" : "opacity-25"
              }`}
              style={{ background: `radial-gradient(circle, ${colors[0]}, ${colors[1]} 60%, transparent)` }}
            />
            <motion.img
              src={track?.artwork || `${BASE}/icon.png`}
              alt={track?.title || "Artwork"}
              animate={{ scale: isPlaying ? 1 : 0.93 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="relative aspect-square w-64 rounded-3xl object-cover shadow-[0_28px_80px_rgba(0,0,0,0.75)] xl:w-80"
            />
          </div>
          <h2 className="mt-6 max-w-md truncate text-3xl font-bold tracking-tight">
            {track?.title || "Ready to Play"}
          </h2>
          <p className="mt-1 max-w-md truncate text-base text-white/60">
            {track?.artist || "Pick a track from Home, Search, or Library"}
          </p>

          <div className="mt-5 w-full max-w-md space-y-1.5">
            <div className="relative flex items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-[var(--faserf-accent)] transition-[width] duration-150" style={{ width: `${pct}%` }} />
              </div>
              <input
                type="range"
                aria-label="Seek"
                min={0}
                max={Math.max(duration, 1)}
                step={1}
                value={Math.min(currentTime, Math.max(duration, 1))}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
              />
            </div>
            <div className="flex justify-between text-xs font-medium tabular-nums text-white/50">
              <span>{fmtTime(currentTime)}</span>
              <span>{fmtTime(duration)}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              data-tv-focusable="true"
              onClick={onToggleShuffle}
              className={`tv-focus rounded-full p-3 ${shuffle ? "text-[var(--faserf-accent)]" : "text-white/60"}`}
            >
              <Shuffle className="h-5 w-5" />
            </button>
            <button
              data-tv-focusable="true"
              onClick={onPrev}
              className="tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20"
            >
              <SkipBack className="h-6 w-6" />
            </button>
            <button
              data-tv-focusable="true"
              onClick={onTogglePlay}
              className="tv-focus rounded-full bg-[var(--faserf-accent)] p-5 text-black shadow-lg"
            >
              {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 fill-current" />}
            </button>
            <button
              data-tv-focusable="true"
              onClick={onNext}
              className="tv-focus rounded-full bg-white/10 p-3.5 hover:bg-white/20"
            >
              <SkipForward className="h-6 w-6" />
            </button>
            <button
              data-tv-focusable="true"
              onClick={onToggleRepeat}
              className={`tv-focus rounded-full p-3 ${repeat ? "text-[var(--faserf-accent)]" : "text-white/60"}`}
            >
              <Repeat className="h-5 w-5" />
            </button>
            <button
              data-tv-focusable="true"
              onClick={onToggleLike}
              className={`tv-focus rounded-full p-3 ${liked ? "text-[var(--faserf-err)]" : "text-white/60"}`}
            >
              <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        <div className="glass-panel no-scrollbar h-[420px] overflow-y-auto rounded-3xl p-6 lg:col-span-6">
          {sideTab === "lyrics" && (
            <div className="space-y-3">
              {lyrics.length === 0 ? (
                <p className="text-sm text-white/50">Synced lyrics will appear here once a track plays.</p>
              ) : (
                lyrics.map((line, i) => {
                  const active = i === activeIdx;
                  return (
                    <p
                      key={i}
                      ref={active ? activeLyricRef : null}
                      className={`text-lg font-semibold leading-relaxed transition-opacity ${
                        active ? "text-white" : "text-white/40"
                      }`}
                    >
                      {line}
                    </p>
                  );
                })
              )}
            </div>
          )}
          {sideTab === "queue" && (
            <div className="space-y-2">
              {queue.length === 0 ? (
                <p className="text-sm text-white/50">Queue is empty.</p>
              ) : (
                queue.map((q, i) => (
                  <button
                    key={`${q.title}-${i}`}
                    data-tv-focusable="true"
                    onClick={() => onSelectTrack(q)}
                    className="tv-focus flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]"
                  >
                    <img src={q.artwork || `${BASE}/icon.png`} alt="" className="h-11 w-11 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{q.title}</div>
                      <div className="truncate text-xs text-white/55">{q.artist}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
          {sideTab === "devices" && (
            <div className="space-y-2">
              {devices.length === 0 ? (
                <p className="text-sm text-white/50">No LAN Chromecast or HA speakers discovered yet.</p>
              ) : (
                devices.map((dev) => (
                  <button
                    key={dev.id}
                    data-tv-focusable="true"
                    onClick={() => {
                      if (dev.kind === "home_assistant") {
                        void apiFetch("/api/v1/cast/ha-play", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            entity_id: dev.id,
                            track_url: track?.streamUrl || "",
                            title: track?.title || "Revera Media Hub",
                          }),
                        });
                      } else {
                        void apiFetch("/api/v1/cast/play", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ device_id: dev.id, title: track?.title || "Revera Media Hub" }),
                        });
                      }
                    }}
                    className="tv-focus flex w-full items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 text-sm font-semibold hover:bg-white/[0.12]"
                  >
                    <span>{dev.name}</span>
                    <Cast className="h-4 w-4 text-[var(--faserf-accent)]" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
