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
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={SHEET_SPRING}
            onClick={(e) => e.stopPropagation()}
            className={`glass-panel faserf-gpu-layer flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#101219]/92 sm:rounded-3xl ${maxWidthClass}`}
          >
            {(title || subtitle) && (
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                <div className="min-w-0">
                  {title && <div className="truncate text-base font-bold text-white">{title}</div>}
                  {subtitle && <div className="truncate text-xs text-white/55">{subtitle}</div>}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="rounded-full bg-white/10 p-2 text-white/75 transition hover:bg-white/20 hover:text-white"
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
