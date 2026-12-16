import type { ReactNode } from "react";
import { motion } from "framer-motion";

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
  actionButton?: {
    ariaLabel: string;
    icon: ReactNode;
    active?: boolean;
    onClick: () => void;
  };
  className?: string;
}

export function FloatingDock<T extends string>({
  tabs,
  activeTab,
  onSelect,
  actionButton,
  className = "",
}: FloatingDockProps<T>) {
  return (
    <nav
      className={`fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center gap-2.5 sm:bottom-5 ${className}`}
      aria-label="Primary navigation"
    >
      <div className="glass-pill flex flex-1 items-center justify-around rounded-full p-1.5">
        {tabs.map((tab) => {
          const isActive = tab.activeMatch ?? activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`faserf-spring relative flex flex-1 flex-col items-center justify-center rounded-full py-2 text-[11px] font-semibold ${
                isActive ? "text-[#f43f72]" : "text-white/75 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white/[0.12]"
                />
              )}
              <span className="relative z-10 mb-0.5 flex h-5 w-5 items-center justify-center">{tab.icon}</span>
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {actionButton && (
        <button
          type="button"
          onClick={actionButton.onClick}
          aria-label={actionButton.ariaLabel}
          className={`glass-pill faserf-spring grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full active:scale-95 ${
            actionButton.active ? "text-[#f43f72]" : "text-white/85 hover:text-white"
          }`}
        >
          {actionButton.icon}
        </button>
      )}
    </nav>
  );
}
