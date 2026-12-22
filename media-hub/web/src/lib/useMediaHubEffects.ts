import { useCallback, useEffect, useState } from "react";
import { BASE, type UiLook } from "./api";

type Tab = "home" | "search" | "library" | "store";

interface PlayerKeyHandlers {
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (v: number) => void;
  volume: number;
}

export function useTvPairToken() {
  const [tvPairToken, setTvPairToken] = useState(() => {
    const param = new URLSearchParams(window.location.search).get("tv_pair") || "";
    if (param) {
      sessionStorage.setItem("revera_tv_pair", param);
      return param;
    }
    return sessionStorage.getItem("revera_tv_pair") || "";
  });

  const clearTvPairToken = useCallback(() => {
    setTvPairToken("");
    sessionStorage.removeItem("revera_tv_pair");
    const u = new URL(window.location.href);
    if (u.searchParams.has("tv_pair")) {
      u.searchParams.delete("tv_pair");
      window.history.replaceState({}, "", `${u.pathname}${u.search}${u.hash}`);
    }
  }, []);

  return { tvPairToken, clearTvPairToken };
}

export function useMediaHubEffects({
  refreshData,
  player,
  uiLook,
  setIsOnline,
  setShortcutsOpen,
  setTab,
}: {
  refreshData: () => Promise<void>;
  player: PlayerKeyHandlers;
  uiLook: UiLook | null;
  setIsOnline: (online: boolean) => void;
  setShortcutsOpen: (updater: (v: boolean) => boolean) => void;
  setTab: (tab: Tab) => void;
}) {
  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${wsProto}//${window.location.host}${BASE}/ws`);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as { event?: string };
        if (msg.event === "extensions_changed" || msg.event === "extensions_updated" || msg.event === "pass_received") {
          void refreshData();
        }
      } catch {
        // ignore invalid frames
      }
    };
    return () => ws.close();
  }, [refreshData]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (ev.key === "?") {
        ev.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (ev.key === " ") {
        ev.preventDefault();
        player.togglePlay();
      } else if (ev.key === "/") {
        ev.preventDefault();
        setTab("search");
      } else if (ev.key === "n") {
        player.nextTrack();
      } else if (ev.key === "p") {
        player.prevTrack();
      } else if (ev.key === "m") {
        player.setVolume(player.volume > 0 ? 0 : 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("keydown", onKey);
    };
  }, [player, setIsOnline, setShortcutsOpen, setTab]);

  useEffect(() => {
    if (uiLook?.colors?.accent) {
      document.documentElement.style.setProperty("--revera-accent", uiLook.colors.accent);
    }
  }, [uiLook]);
}
