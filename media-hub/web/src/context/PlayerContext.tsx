import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePlaybackSocketSync } from "../lib/usePlaybackSocketSync";
import type { ConnectionPhase } from "@faserf/ui-core/media-connector";
import {
  BASE,
  apiFetch,
  extractDominantColors,
  saveTrackOpfs,
  type TrackInfoEntry,
  type TrackItem,
} from "../lib/api";

declare global {
  interface Window {
    ReveraNative?: {
      updatePlayback: (title: string, artist: string, playing: boolean) => void;
      openServerSettings: () => void;
    };
    __reveraMediaCommand?: (cmd: string) => void;
  }
}

interface PlayerContextValue {
  queue: TrackItem[];
  currentTrack: TrackItem | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  liked: boolean;
  colors: [string, string, string];
  lyrics: string[];
  romanization: string[];
  trackInfo: TrackInfoEntry[];
  playTrack: (track: TrackItem, list?: TrackItem[]) => Promise<void>;
  enqueueTrack: (track: TrackItem) => void;
  reorderQueue: (next: TrackItem[]) => void;
  removeFromQueue: (idx: number) => void;
  clearQueue: () => void;
  audioElement: HTMLAudioElement | null;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (sec: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleLike: () => Promise<void>;
  downloadCurrent: () => Promise<void>;
  wsPhase: ConnectionPhase;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({
  children,
  authenticated,
  onNotify,
}: {
  children: ReactNode;
  authenticated: boolean;
  onNotify: (msg: string) => void;
}) {
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState(false);
  const [colors, setColors] = useState<[string, string, string]>(["var(--faserf-accent)", "var(--faserf-info)", "var(--faserf-ok)"]);
  const [lyrics, setLyrics] = useState<string[]>([]);
  const [romanization, setRomanization] = useState<string[]>([]);
  const [trackInfo, setTrackInfo] = useState<TrackInfoEntry[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playTrack = useCallback(
    async (track: TrackItem, list?: TrackItem[]) => {
      setCurrentTrack(track);
      setLiked(false);
      setLyrics([]);
      setRomanization([]);
      setTrackInfo([]);
      if (list && list.length > 0) {
        setQueue(list);
      } else {
        setQueue((prev) =>
          prev.some((t) => t.title === track.title && t.artist === track.artist) ? prev : [track, ...prev]
        );
      }

      let src = track.objectUrl || track.streamUrl || "";
      if (!src) {
        try {
          const res = await apiFetch<{
            resolved: boolean;
            source?: { result?: { url?: string } };
          }>("/api/v1/resolve/audio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(track),
          });
          const rawUrl = res.source?.result?.url;
          if (rawUrl) {
            src = rawUrl.startsWith("http")
              ? `${BASE}/api/v1/stream/proxy?url=${encodeURIComponent(rawUrl)}`
              : rawUrl;
          }
        } catch (err) {
          onNotify(`Stream error: ${(err as Error).message}`);
        }
      }

      if (src && audioRef.current) {
        audioRef.current.src = src;
        try {
          await audioRef.current.play();
          setPlaying(true);
        } catch {
          setPlaying(false);
          onNotify("Tap play to start audio playback");
        }
      } else {
        onNotify("No audio plugin resolved this track");
      }

      void apiFetch<{ lyrics?: { result?: string | string[] }[]; romanization?: { result?: string[] }[] }>(
        "/api/v1/resolve/lyrics",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(track),
        }
      )
        .then((res) => {
          const first = res.lyrics?.[0]?.result;
          if (Array.isArray(first)) setLyrics(first.map(String));
          else if (typeof first === "string") setLyrics(first.split("\n"));
          const rom = res.romanization?.[0]?.result;
          if (Array.isArray(rom)) setRomanization(rom.map(String));
        })
        .catch(() => undefined);

      void apiFetch<{ trackinfo?: TrackInfoEntry[] }>("/api/v1/resolve/trackinfo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(track),
      })
        .then((res) => setTrackInfo(res.trackinfo || []))
        .catch(() => undefined);
    },
    [onNotify]
  );

  const enqueueTrack = useCallback((track: TrackItem) => {
    setQueue((prev) => [...prev, track]);
    onNotify(`Added "${track.title}" to queue`);
  }, [onNotify]);

  const removeFromQueue = useCallback((idx: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const clearQueue = useCallback(() => setQueue([]), []);

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || !currentTrack) return;
    if (el.paused) {
      void el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [currentTrack]);

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (shuffle && queue.length > 1) {
      const idx = Math.floor(Math.random() * queue.length);
      void playTrack(queue[idx]!);
      return;
    }
    const idx = currentTrack
      ? queue.findIndex((t) => t.title === currentTrack.title && t.artist === currentTrack.artist)
      : -1;
    const next = queue[(idx + 1) % queue.length];
    if (next) void playTrack(next);
  }, [currentTrack, playTrack, queue, shuffle]);

  const prevTrack = useCallback(() => {
    const el = audioRef.current;
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      return;
    }
    if (queue.length === 0) return;
    const idx = currentTrack
      ? queue.findIndex((t) => t.title === currentTrack.title && t.artist === currentTrack.artist)
      : 0;
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) void playTrack(prev);
  }, [currentTrack, playTrack, queue]);

  const seek = useCallback((sec: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = sec;
      setCurrentTime(sec);
    }
  }, []);

  const toggleLike = useCallback(async () => {
    if (!currentTrack) return;
    const prev = liked;
    const next = !prev;
    setLiked(next);
    try {
      await apiFetch(`/api/v1/user/like?liked=${next}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentTrack),
      });
      onNotify(next ? "Saved to Liked Songs" : "Removed from Liked Songs");
    } catch {
      setLiked(prev);
      onNotify("Could not save favorite — reverted");
    }
  }, [currentTrack, liked, onNotify]);

  const downloadCurrent = useCallback(async () => {
    if (!currentTrack) return;
    try {
      await saveTrackOpfs(currentTrack);
      onNotify("Saved offline (OPFS)");
    } catch (err) {
      onNotify(`Download failed: ${(err as Error).message}`);
    }
  }, [currentTrack, onNotify]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (currentTrack?.artwork) {
      void extractDominantColors(currentTrack.artwork).then(setColors);
    }
  }, [currentTrack?.artwork]);

  const handleRemotePlaybackState = useCallback((st: { is_playing: boolean; volume: number }) => {
    if (typeof st.volume === "number" && Number.isFinite(st.volume)) {
      const clamped = Math.max(0, Math.min(1, st.volume));
      setVolume(clamped);
      if (audioRef.current) audioRef.current.volume = clamped;
    }
  }, []);

  const { phase: wsPhase, sendOptimisticCommand } = usePlaybackSocketSync({
    authenticated,
    colors,
    onRemoteState: handleRemotePlaybackState,
    onNotify,
  });

  const optimisticTogglePlay = useCallback(() => {
    const el = audioRef.current;
    if (!el || !currentTrack) return;
    const wasPlaying = !el.paused;
    togglePlay();
    void sendOptimisticCommand({ action: wasPlaying ? "pause" : "play" }, () => {
      if (wasPlaying) void el.play().catch(() => undefined);
      else el.pause();
      setPlaying(wasPlaying);
    });
  }, [currentTrack, sendOptimisticCommand, togglePlay]);

  const optimisticSeek = useCallback((sec: number) => {
    const prev = currentTime;
    seek(sec);
    void sendOptimisticCommand({ action: "seek", position_ms: Math.round(sec * 1000) }, () => seek(prev));
  }, [currentTime, seek, sendOptimisticCommand]);

  const optimisticVolume = useCallback((v: number) => {
    const prev = volume;
    setVolume(v);
    void sendOptimisticCommand({ action: "volume", volume: v }, () => setVolume(prev));
  }, [sendOptimisticCommand, volume]);

  const optimisticNext = useCallback(() => {
    nextTrack();
    void sendOptimisticCommand({ action: "next" });
  }, [nextTrack, sendOptimisticCommand]);

  const optimisticPrev = useCallback(() => {
    prevTrack();
    void sendOptimisticCommand({ action: "previous" });
  }, [prevTrack, sendOptimisticCommand]);

  useEffect(() => {
    if (!authenticated || queue.length === 0) return;
    const t = window.setTimeout(() => {
      void apiFetch("/api/v1/user/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(queue.slice(0, 50)),
      }).catch(() => undefined);
    }, 600);
    return () => window.clearTimeout(t);
  }, [authenticated, queue]);

  useEffect(() => {
    if (window.ReveraNative && currentTrack) {
      window.ReveraNative.updatePlayback(currentTrack.title, currentTrack.artist, playing);
    }
    if ("mediaSession" in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || "Revera Media Hub",
        artwork: currentTrack.artwork ? [{ src: currentTrack.artwork, sizes: "512x512" }] : [],
      });
      navigator.mediaSession.setActionHandler("play", togglePlay);
      navigator.mediaSession.setActionHandler("pause", togglePlay);
      navigator.mediaSession.setActionHandler("nexttrack", nextTrack);
      navigator.mediaSession.setActionHandler("previoustrack", prevTrack);
    }
  }, [currentTrack, nextTrack, playing, prevTrack, togglePlay]);

  useEffect(() => {
    window.__reveraMediaCommand = (cmd: string) => {
      if (cmd === "play" || cmd === "pause" || cmd === "toggle") togglePlay();
      else if (cmd === "next") nextTrack();
      else if (cmd === "prev") prevTrack();
    };
    return () => {
      delete window.__reveraMediaCommand;
    };
  }, [nextTrack, prevTrack, togglePlay]);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentTrack,
        playing,
        currentTime,
        duration,
        buffered,
        volume,
        shuffle,
        repeat,
        liked,
        colors,
        lyrics,
        romanization,
        trackInfo,
        playTrack,
        enqueueTrack,
        reorderQueue: (next: TrackItem[]) => setQueue(next),
        removeFromQueue,
        clearQueue,
        audioElement: audioRef.current,
        togglePlay: optimisticTogglePlay,
        nextTrack: optimisticNext,
        prevTrack: optimisticPrev,
        seek: optimisticSeek,
        setVolume: optimisticVolume,
        toggleShuffle: () => setShuffle((v) => !v),
        toggleRepeat: () => setRepeat((v) => !v),
        toggleLike,
        downloadCurrent,
        wsPhase,
      }}
    >
      <audio
        ref={audioRef}
        preload="auto"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          onNotify("Audio playback failed — try another source or check connection");
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onProgress={(e) => {
          const el = e.currentTarget;
          if (el.buffered.length > 0 && el.duration > 0) {
            setBuffered((el.buffered.end(el.buffered.length - 1) / el.duration) * 100);
          }
        }}
        onEnded={() => {
          if (repeat && audioRef.current) {
            audioRef.current.currentTime = 0;
            void audioRef.current.play();
          } else {
            nextTrack();
          }
        }}
      />
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}
