import { ReactNode, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";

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
  layout?: "floating-dock" | "rail";
  children: ReactNode;
  bottomBar?: ReactNode;
}

function findNextFocusable(current: HTMLElement, dir: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight"): HTMLElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>('[data-tv-focusable="true"]')).filter(
    (el) => el !== current && !el.hasAttribute("disabled") && el.offsetParent !== null,
  );
  if (!candidates.length) return null;
  const r = current.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of candidates) {
    const cr = el.getBoundingClientRect();
    const dx = cr.left + cr.width / 2 - cx;
    const dy = cr.top + cr.height / 2 - cy;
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
  layout = "floating-dock",
  children,
  bottomBar,
}: TvShellProps) {
  const prefersReducedMotion = useReducedMotion();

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
          document.querySelector<HTMLElement>('[data-tv-focusable="true"]')?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack, onMediaToggle, onMediaNext, onMediaPrev]);

  const navButtons = items.map((item) => {
    const active = item.id === activeId;
    const isDock = layout === "floating-dock";
    return (
      <button
        key={item.id}
        type="button"
        data-tv-focusable="true"
        aria-current={active ? "page" : undefined}
        onClick={() => onSelect(item.id)}
        className={`tv-focus relative flex min-h-[var(--faserf-tap-min,44px)] items-center overflow-hidden text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] motion-reduce:transition-none ${
          isDock ? "gap-2 rounded-full px-4 py-2.5" : "gap-3.5 rounded-2xl px-3.5 py-3"
        } ${
          active
            ? "text-[var(--faserf-on-accent)]"
            : "text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface-3)] hover:text-[var(--faserf-text)] focus:bg-[var(--faserf-surface-3)] focus:text-[var(--faserf-text)]"
        }`}
      >
        {active && (
          <motion.span
            layoutId="tv-nav-pill"
            transition={prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
            className={`absolute inset-0 -z-10 bg-[var(--faserf-accent)] ${isDock ? "rounded-full" : "rounded-2xl"}`}
          />
        )}
        <span className="shrink-0">{item.icon}</span>
        <span
          className={
            isDock
              ? "truncate"
              : "truncate opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
          }
        >
          {item.label}
        </span>
      </button>
    );
  });

  if (layout === "floating-dock") {
    return (
      <div className="relative z-10 flex min-h-dvh flex-col bg-transparent text-[var(--faserf-text)]">
        <div className="flex-1 px-6 py-5 pb-32 sm:px-8">{children}</div>
        <div className="fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-4">
          {bottomBar}
          <nav
            aria-label={title}
            className="faserf-glass-refractive flex max-w-2xl items-center gap-1 rounded-full border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] p-1.5 shadow-[0_16px_42px_rgba(0,0,0,0.42)] backdrop-blur-2xl"
          >
            {navButtons}
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex min-h-dvh bg-transparent text-[var(--faserf-text)]">
      <aside className="group sticky top-0 z-20 flex h-dvh w-20 shrink-0 flex-col gap-2 border-e border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] px-3 py-6 backdrop-blur-2xl transition-all duration-300 focus-within:w-56 hover:w-56 motion-reduce:transition-none motion-reduce:backdrop-blur-none">
        <div className="mb-5 flex items-center gap-3 overflow-hidden px-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--faserf-accent)] text-sm font-black text-[var(--faserf-on-accent)]">
            {title.slice(0, 1).toUpperCase()}
          </div>
          <span className="truncate text-base font-bold opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none">
            {title}
          </span>
        </div>
        {navButtons}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 px-8 py-6 pb-28">{children}</div>
        {bottomBar}
      </div>
    </div>
  );
}
