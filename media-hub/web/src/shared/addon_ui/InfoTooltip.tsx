import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export interface InfoTooltipProps {
  text: string;
  label?: string;
  className?: string;
}

/**
 * Touch- and desktop-friendly info popover that opens on click/tap or keyboard focus
 * and clamps inside the viewport so it never overflows off-screen on mobile.
 */
export function InfoTooltip({ text, label = "More info", className = "" }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tipId = useId();

  useEffect(() => {
    if (!open) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect) {
      setAlignRight(rect.left > window.innerWidth / 2);
    }
    const onDocDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("touchstart", onDocDown, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("touchstart", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={wrapRef}
      className={`relative inline-flex items-center align-middle ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--faserf-glass-border)] bg-white/[0.06] text-[11px] font-bold text-[var(--secondary-text-color)] transition-colors hover:border-[var(--faserf-accent,#00a884)] hover:text-[var(--faserf-accent,#00a884)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--faserf-accent,#00a884)]"
      >
        i
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={tipId}
            role="tooltip"
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 460, damping: 32 }}
            className={`absolute bottom-full z-40 mb-2 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] p-2.5 text-left text-xs font-normal leading-relaxed text-[var(--primary-text-color)] shadow-xl backdrop-blur-xl ${
              alignRight ? "right-0" : "left-0"
            }`}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
