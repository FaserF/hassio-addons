import { useEffect, useRef, useState } from "react";
import { BASE } from "./api";
import {
  PlaybackSocket,
  type ConnectionPhase,
  type PlaybackCommand,
  type PlaybackStateSnapshot,
} from "../shared/ui-core/media-connector";

/**
 * Connects the web PWA to `/api/ws/playback` using the shared `@faserf/ui-core`
 * PlaybackSocket with exponential backoff, monotonic state diffs, and optimistic acks.
 */
export function usePlaybackSocketSync({
  authenticated,
  colors,
  onRemoteState,
  onNotify,
}: {
  authenticated: boolean;
  colors: [string, string, string];
  onRemoteState?: (state: PlaybackStateSnapshot) => void;
  onNotify?: (msg: string) => void;
}) {
  const socketRef = useRef<PlaybackSocket | null>(null);
  const [phase, setPhase] = useState<ConnectionPhase>("idle");

  // Push artwork-driven CSS variables to root for glass & accent theming.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--revera-art-dominant", colors[0]);
    root.style.setProperty("--revera-art-vibrant", colors[1]);
    root.style.setProperty("--revera-art-muted", colors[2]);
  }, [colors]);

  useEffect(() => {
    if (!authenticated || typeof WebSocket === "undefined") {
      setPhase("idle");
      return;
    }
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${proto}//${window.location.host}${BASE}/api/ws/playback`;
    const sock = new PlaybackSocket({
      url: wsUrl,
      onPhase: (nextPhase) => setPhase(nextPhase),
      onState: (st) => onRemoteState?.(st),
    });
    socketRef.current = sock;
    sock.connect();
    return () => {
      sock.close();
      socketRef.current = null;
    };
  }, [authenticated, onRemoteState]);

  const sendOptimisticCommand = async (cmd: PlaybackCommand, onRollback?: () => void) => {
    const sock = socketRef.current;
    if (!sock || sock.currentPhase !== "connected") return;
    try {
      const ack = await sock.sendCommand(cmd);
      if (!ack.ok) {
        onRollback?.();
        onNotify?.(ack.error || "Playback command rejected by server");
      }
    } catch {
      onRollback?.();
      onNotify?.("Connection lost — command reverted");
    }
  };

  return { phase, sendOptimisticCommand };
}
