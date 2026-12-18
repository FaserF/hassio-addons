import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

const SHEET_SPRING = { type: "spring" as const, stiffness: 360, damping: 32, mass: 0.85 };

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: ModalSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/78 p-0 backdrop-blur-xl sm:items-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : "Dialog"}
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={SHEET_SPRING}
            onClick={(e) => e.stopPropagation()}
            className={`glass-panel faserf-gpu-layer flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] text-[var(--primary-text-color)] shadow-[var(--faserf-shadow-float)] sm:rounded-3xl ${maxWidthClass}`}
          >
            {(title || subtitle) && (
              <div className="flex items-center justify-between border-b border-[var(--faserf-glass-border)] px-5 py-4">
                <div className="min-w-0">
                  {title && <div className="truncate text-base font-bold text-[var(--primary-text-color)]">{title}</div>}
                  {subtitle && <div className="truncate text-xs text-[var(--secondary-text-color)]">{subtitle}</div>}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-full bg-[var(--faserf-surface-3,rgba(127,127,127,0.16))] p-2 text-[var(--secondary-text-color)] transition hover:text-[var(--primary-text-color)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="faserf-touch-scroll flex-1 overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
