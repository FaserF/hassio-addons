import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useScrollChrome } from "./hooks";

export interface DockTabItem<T extends string = string> {
  id: T;
  label: string;
  icon: ReactNode;
  activeMatch?: boolean;
}

export interface FloatingDockProps<T extends string = string> {
  tabs: ReadonlyArray<DockTabItem<T>>;
  activeTab: T;
  onSelect: (id: T) => void;
  autoHide?: boolean;
  embedded?: boolean;
  tvRailMode?: boolean;
  miniPlayerSlot?: ReactNode;
  actionButton?: {
    ariaLabel: string;
    icon: ReactNode;
    active?: boolean;
    onClick: () => void;
  };
  className?: string;
}

const DOCK_SPRING = { type: "spring" as const, stiffness: 460, damping: 32, mass: 0.8 };

export function FloatingDock<T extends string>({
  tabs,
  activeTab,
  onSelect,
  autoHide = true,
  embedded = false,
  tvRailMode = false,
  miniPlayerSlot,
  actionButton,
  className = "",
}: FloatingDockProps<T>) {
  const { hidden, reveal } = useScrollChrome({ enabled: autoHide && !tvRailMode });
  const isHidden = autoHide && !tvRailMode && hidden;
  const barRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const lastIdxRef = useRef<number | null>(null);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);

  if (tvRailMode) {
    return (
      <nav
        aria-label="TV navigation rail"
        className={`flex flex-col gap-2 rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface)] p-2 ${className}`}
      >
        {tabs.map((tab) => {
          const isActive = tab.activeMatch ?? activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                isActive
                  ? "bg-[var(--faserf-accent-soft)] text-[var(--faserf-accent-text)]"
                  : "text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface-2)] hover:text-[var(--faserf-text)]"
              }`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  const indexForClientX = (clientX: number): number => {
    const el = barRef.current;
    if (!el || tabs.length === 0) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(tabs.length - 1, Math.floor(((clientX - rect.left) / rect.width) * tabs.length)));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (tabs.length < 2) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    lastIdxRef.current = indexForClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // pointer capture optional on older WebViews
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (!movedRef.current && Math.abs(e.clientX - startXRef.current) < 8) return;
    movedRef.current = true;
    const idx = indexForClientX(e.clientX);
    if (idx !== lastIdxRef.current) {
      lastIdxRef.current = idx;
      try {
        navigator.vibrate?.(8);
      } catch {
        // vibrate unsupported
      }
      setScrubIndex(idx);
      const targetTab = tabs[idx];
      if (targetTab && targetTab.id !== activeTab) {
        reveal();
        onSelect(targetTab.id);
      }
    }
  };

  const handlePointerEnd = () => {
    draggingRef.current = false;
    lastIdxRef.current = null;
    setScrubIndex(null);
    window.setTimeout(() => {
      movedRef.current = false;
    }, 0);
  };

  return (
    <motion.nav
      initial={false}
      animate={{ y: isHidden ? 96 : 0, opacity: isHidden ? 0 : 1, scale: isHidden ? 0.94 : 1 }}
      transition={DOCK_SPRING}
      style={{
        pointerEvents: isHidden ? "none" : "auto",
        ...(embedded ? {} : { bottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }),
      }}
      className={`${
        embedded
          ? "relative mx-auto flex w-full max-w-lg flex-col items-center gap-2"
          : "fixed inset-x-3 z-30 mx-auto flex max-w-lg flex-col items-center gap-2"
      } ${className}`}
      aria-label="Primary navigation"
    >
      {miniPlayerSlot && (
        <div className="faserf-glass-refractive w-full overflow-hidden rounded-full px-3 py-1.5">
          {miniPlayerSlot}
        </div>
      )}
      <div className="flex w-full items-center gap-2.5">
        <div
          ref={barRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="faserf-glass-refractive relative flex flex-1 touch-none select-none items-center justify-around rounded-full p-1.5 shadow-[inset_1px_1px_0_var(--faserf-glass-highlight),0_16px_40px_rgba(0,0,0,0.28)]"
        >
          {tabs.map((tab, idx) => {
            const isActive = scrubIndex !== null ? scrubIndex === idx : (tab.activeMatch ?? activeTab === tab.id);
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={DOCK_SPRING}
                onClick={() => {
                  if (movedRef.current) return;
                  reveal();
                  onSelect(tab.id);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`relative z-10 flex min-h-[44px] min-w-[44px] flex-1 flex-col items-center justify-center rounded-full px-1 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                  isActive
                    ? "text-[var(--faserf-accent-text)]"
                    : "text-[var(--faserf-text-muted)] hover:text-[var(--faserf-text)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="faserf-dock-pill"
                    animate={{ scale: scrubIndex !== null ? 1.07 : 1 }}
                    transition={DOCK_SPRING}
                    className="absolute inset-0 -z-10 rounded-full border border-[var(--faserf-glass-border-strong)] bg-[color-mix(in_oklch,var(--faserf-accent)_18%,var(--faserf-surface-3))] shadow-[inset_0_1px_0_var(--faserf-glass-highlight)]"
                  />
                )}
                <span className="mb-0.5 flex h-5 w-5 shrink-0 items-center justify-center">{tab.icon}</span>
                <span className="max-w-full truncate">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {actionButton && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={DOCK_SPRING}
            onClick={() => {
              reveal();
              actionButton.onClick();
            }}
            aria-label={actionButton.ariaLabel}
            className={`faserf-glass-refractive grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full shadow-[inset_1px_1px_0_var(--faserf-glass-highlight),0_16px_40px_rgba(0,0,0,0.28)] transition-colors ${
              actionButton.active
                ? "text-[var(--faserf-accent,#03a9f4)]"
                : "text-[var(--primary-text-color)] opacity-85 hover:opacity-100"
            }`}
          >
            {actionButton.icon}
          </motion.button>
        )}
      </div>
    </motion.nav>
  );
}
