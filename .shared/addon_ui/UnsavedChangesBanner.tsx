import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, RotateCcw, Save } from "lucide-react";

export interface UnsavedChangesBannerProps {
  isDirty: boolean;
  onSave: () => void | Promise<void>;
  onDiscard?: () => void;
  isSaving?: boolean;
  message?: string;
  description?: string;
  saveLabel?: string;
  discardLabel?: string;
  showBeforeUnloadPrompt?: boolean;
  className?: string;
}

/**
 * Sticky floating dirty-form bar with optional beforeunload guard.
 */
export function UnsavedChangesBanner({
  isDirty,
  onSave,
  onDiscard,
  isSaving = false,
  message = "Unsaved Changes",
  description = "You have unsaved changes that will be lost if you leave.",
  saveLabel = "Save Changes",
  discardLabel = "Discard",
  showBeforeUnloadPrompt = true,
  className = "",
}: UnsavedChangesBannerProps) {
  useEffect(() => {
    if (!showBeforeUnloadPrompt || !isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, showBeforeUnloadPrompt]);

  return (
    <AnimatePresence>
      {isDirty && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.96 }}
          transition={{ type: "spring", damping: 26, stiffness: 360 }}
          role="status"
          aria-live="polite"
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
          className={`fixed inset-x-4 z-50 mx-auto max-w-xl sm:left-auto sm:right-6 ${className}`}
        >
          <div className="flex flex-col items-start justify-between gap-3 rounded-[var(--faserf-radius-lg,18px)] border border-[var(--faserf-warn)] bg-[var(--faserf-glass-elevated)] p-3.5 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-3)] backdrop-blur-2xl sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--faserf-warn-soft)] text-[var(--faserf-warn)]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h4 className="m-0 text-sm font-bold">{message}</h4>
                <p className="m-0 truncate text-xs text-[var(--faserf-text-muted)]">{description}</p>
              </div>
            </div>
            <div className="flex w-full shrink-0 justify-end gap-2 sm:w-auto">
              {onDiscard && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onDiscard}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-3.5 text-xs font-semibold text-[var(--faserf-text)] hover:border-[var(--faserf-border-strong)] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {discardLabel}
                </button>
              )}
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void onSave()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--faserf-warn)] px-4 text-xs font-bold text-[var(--faserf-on-warn)] hover:opacity-90 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {isSaving ? "Saving..." : saveLabel}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
