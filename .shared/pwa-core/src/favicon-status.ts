/**
 * Dynamic Canvas Status Favicon (ported from CUSM faviconUtils).
 * Overlays Emerald (online), Amber (connecting), Rose (offline), or a spinning
 * sync ring on top of the app's existing favicon. Pauses rAF on low-perf/hidden tabs.
 */
import type { ConnectivityState } from "./network-supervisor";

/** Exact sRGB parity with `dark.{ok,warn,err}` in `faserf-tokens.json` for Canvas 2D. */
const STATUS_COLORS: Record<ConnectivityState, string> = {
  online: "#4ac06c",
  connecting: "#f5a91f",
  offline: "#f75d59",
};

let originalHref: string | null = null;
let rafId: number | null = null;
let rotation = 0;

function stopAnimation(): void {
  if (rafId !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(rafId);
  }
  rafId = null;
}

export function resetStatusFavicon(): void {
  stopAnimation();
  const link = globalThis.document?.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
  if (link && originalHref) {
    link.href = originalHref;
  }
}

export type FaviconPlaybackState = "playing" | "paused" | "idle";

export function updateStatusFavicon(
  status: ConnectivityState,
  isRetrying = false,
  playbackState: FaviconPlaybackState = "idle",
): void {
  const doc = globalThis.document;
  if (!doc) return;
  const link = doc.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
  if (!link) return;
  if (!originalHref) originalHref = link.href;

  if (status === "online" && !isRetrying && playbackState === "idle") {
    stopAnimation();
    link.href = originalHref;
    return;
  }

  const baseSrc = originalHref;
  const canvas = doc.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = baseSrc;
  img.onload = () => {
    stopAnimation();
    const color = STATUS_COLORS[status] ?? STATUS_COLORS.connecting;

    const render = (): void => {
      ctx.clearRect(0, 0, 32, 32);
      ctx.globalAlpha = status === "online" ? 1 : 0.65;
      ctx.drawImage(img, 0, 0, 32, 32);
      ctx.globalAlpha = 1;

      const lowPerf = doc.documentElement.classList.contains("faserf-low-perf") || doc.hidden;
      if (isRetrying && !lowPerf && typeof requestAnimationFrame === "function") {
        ctx.beginPath();
        ctx.arc(24, 24, 6, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0,0,0,0.22)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(24, 24, 6, rotation, rotation + Math.PI * 0.6);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        rotation += 0.14;
        link.href = canvas.toDataURL("image/png");
        rafId = requestAnimationFrame(render);
      } else {
        ctx.beginPath();
        ctx.arc(24, 24, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(24, 24, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        link.href = canvas.toDataURL("image/png");
      }
    };

    render();
  };
}
