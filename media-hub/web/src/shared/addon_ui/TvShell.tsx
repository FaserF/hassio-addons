import { ReactNode, useEffect } from "react";
import { motion } from "framer-motion";

export interface TvNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface TvShellProps {
  items: TvNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onBack?: () => void;
  onMediaToggle?: () => void;
  onMediaNext?: () => void;
  onMediaPrev?: () => void;
  title?: string;
  children: ReactNode;
  bottomBar?: ReactNode;
}

function findNextFocusable(current: HTMLElement, dir: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight"): HTMLElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>('[data-tv-focusable="true"]')).filter(
    (el) => el !== current && !el.hasAttribute("disabled") && el.offsetParent !== null
  );
  if (!candidates.length) return null;
  const r = current.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of candidates) {
    const cr = el.getBoundingClientRect();
    const tx = cr.left + cr.width / 2;
    const ty = cr.top + cr.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;
    const valid =
      (dir === "ArrowRight" && dx > 12) ||
      (dir === "ArrowLeft" && dx < -12) ||
      (dir === "ArrowDown" && dy > 12) ||
      (dir === "ArrowUp" && dy < -12);
    if (!valid) continue;
    const primary = dir === "ArrowLeft" || dir === "ArrowRight" ? Math.abs(dx) : Math.abs(dy);
    const ortho = dir === "ArrowLeft" || dir === "ArrowRight" ? Math.abs(dy) : Math.abs(dx);
    const score = primary + ortho * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

export function TvShell({
  items,
  activeId,
  onSelect,
  onBack,
  onMediaToggle,
  onMediaNext,
  onMediaPrev,
  title = "TV",
  children,
  bottomBar,
}: TvShellProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const first = document.querySelector<HTMLElement>('[data-tv-focusable="true"]');
      if (first && (!document.activeElement || document.activeElement === document.body)) {
        first.focus();
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [activeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const isInput = active?.tagName === "INPUT" || active?.tagName === "TEXTAREA";
      if (e.key === "MediaPlayPause" && onMediaToggle) {
        e.preventDefault();
        onMediaToggle();
        return;
      }
      if (e.key === "MediaTrackNext" && onMediaNext) {
        e.preventDefault();
        onMediaNext();
        return;
      }
      if (e.key === "MediaTrackPrevious" && onMediaPrev) {
        e.preventDefault();
        onMediaPrev();
        return;
      }
      if ((e.key === "Escape" || (e.key === "Backspace" && !isInput)) && onBack) {
        e.preventDefault();
        onBack();
        return;
      }
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (isInput && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
        const next = active ? findNextFocusable(active, e.key) : null;
        if (next) {
          e.preventDefault();
          next.focus();
          next.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
        } else if (!active || active === document.body) {
          const first = document.querySelector<HTMLElement>('[data-tv-focusable="true"]');
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, onMediaToggle, onMediaNext, onMediaPrev]);

  return (
    <div className="relative z-10 flex min-h-screen bg-transparent text-white">
      <aside className="group sticky top-0 z-20 flex h-screen w-20 shrink-0 flex-col gap-2 border-r border-white/[0.08] bg-black/55 px-3 py-6 backdrop-blur-2xl transition-all duration-300 focus-within:w-56 hover:w-56">
        <div className="mb-5 flex items-center gap-3 overflow-hidden px-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1ed760] text-sm font-black text-black">
            {title.slice(0, 1).toUpperCase()}
          </div>
          <span className="truncate text-base font-bold opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
            {title}
          </span>
        </div>
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              data-tv-focusable="true"
              onClick={() => onSelect(item.id)}
              className={`tv-focus relative flex items-center gap-3.5 overflow-hidden rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${
                active ? "text-black" : "text-white/75 hover:bg-white/10 focus:bg-white/15 focus:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="tv-nav-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-2xl bg-white"
                />
              )}
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
                {item.label}
              </span>
            </button>
          );
        })}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 px-8 py-6 pb-28">{children}</div>
        {bottomBar}
      </div>
    </div>
  );
}
