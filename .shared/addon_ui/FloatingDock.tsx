import type { ReactNode } from "react";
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
  actionButton?: {
    ariaLabel: string;
    icon: ReactNode;
    active?: boolean;
    onClick: () => void;
  };
  className?: string;
}

const DOCK_SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

export function FloatingDock<T extends string>({
  tabs,
  activeTab,
  onSelect,
  autoHide = true,
  actionButton,
  className = "",
}: FloatingDockProps<T>) {
  const { hidden, reveal } = useScrollChrome({ enabled: autoHide });
  const isHidden = autoHide && hidden;

  return (
    <motion.nav
      initial={false}
      animate={{ y: isHidden ? 96 : 0, opacity: isHidden ? 0 : 1, scale: isHidden ? 0.94 : 1 }}
      transition={DOCK_SPRING}
      style={{ pointerEvents: isHidden ? "none" : "auto" }}
      className={`fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${className}`}
      aria-label="Primary navigation"
    >
      <div className="glass-pill relative flex flex-1 items-center justify-around rounded-full border border-white/15 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_16px_40px_rgba(0,0,0,0.28)] backdrop-blur-2xl backdrop-saturate-[185%]">
        {tabs.map((tab) => {
          const isActive = tab.activeMatch ?? activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={DOCK_SPRING}
              onClick={() => {
                reveal();
                onSelect(tab.id);
              }}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center rounded-full px-1 py-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? "text-[var(--faserf-accent,#03a9f4)]"
                  : "text-[var(--secondary-text-color)] hover:text-[var(--primary-text-color)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="faserf-dock-pill"
                  transition={DOCK_SPRING}
                  className="absolute inset-0 -z-10 rounded-full bg-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_16%,var(--faserf-surface-3,rgba(127,127,127,0.12)))]"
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
          className={`glass-pill grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_16px_40px_rgba(0,0,0,0.28)] backdrop-blur-2xl backdrop-saturate-[185%] transition-colors ${
            actionButton.active
              ? "text-[var(--faserf-accent,#03a9f4)]"
              : "text-[var(--primary-text-color)] opacity-85 hover:opacity-100"
          }`}
        >
          {actionButton.icon}
        </motion.button>
      )}
    </motion.nav>
  );
}
