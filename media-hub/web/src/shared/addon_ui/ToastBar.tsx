import { AnimatePresence, motion } from "framer-motion";

export interface ToastBarProps {
  message: string;
}

export function ToastBar({ message }: ToastBarProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#1ed760]/35 bg-[#0f1713]/90 px-4 py-2 text-xs font-semibold text-[#1ed760] shadow-xl backdrop-blur-xl"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
