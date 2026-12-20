import { AnimatePresence, motion } from "framer-motion";

export interface ToastBarProps {
  message: string;
  variant?: "success" | "error" | "info";
}

const VARIANT_CLASSES: Record<NonNullable<ToastBarProps["variant"]>, string> = {
  success: "border-[#1ed760]/35 bg-[#0f1713]/90 text-[#1ed760]",
  error: "border-rose-500/40 bg-[#1a0f12]/92 text-rose-300",
  info: "border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] text-[var(--primary-text-color)]",
};

export function ToastBar({ message, variant = "success" }: ToastBarProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role={variant === "error" ? "alert" : "status"}
          aria-live={variant === "error" ? "assertive" : "polite"}
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className={`fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border px-4 py-2 text-center text-xs font-semibold shadow-xl backdrop-blur-xl ${VARIANT_CLASSES[variant]}`}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
