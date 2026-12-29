import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FloatingDock, type DockTabItem } from "./FloatingDock";
import { FaserfFooter } from "./FaserfFooter";

export interface AddonShellProps<T extends string = string> {
  title: string;
  subtitle?: string;
  brandIcon?: ReactNode;
  headerActions?: ReactNode;
  banners?: ReactNode;
  tabs: ReadonlyArray<DockTabItem<T>>;
  activeTab: T;
  onSelectTab: (id: T) => void;
  autoHideDock?: boolean;
  dockActionButton?: {
    ariaLabel: string;
    icon: ReactNode;
    active?: boolean;
    onClick: () => void;
  };
  repoUrl?: string;
  sponsorUrl?: string;
  showAiNotice?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Standardized mobile-first & desktop-friendly HA Add-on shell:
 * sticky glassmorphic TopHeader + fluid main content + bottom FloatingDock.
 */
export function AddonShell<T extends string>({
  title,
  subtitle,
  brandIcon,
  headerActions,
  banners,
  tabs,
  activeTab,
  onSelectTab,
  autoHideDock = true,
  dockActionButton,
  repoUrl,
  sponsorUrl,
  showAiNotice = true,
  footer,
  children,
  className = "",
}: AddonShellProps<T>) {
  return (
    <div className={`relative flex min-h-dvh w-full flex-col overflow-x-clip bg-[var(--faserf-surface-1)] text-[var(--primary-text-color)] ${className}`}>
      <header className="sticky top-0 z-20 border-b border-[var(--faserf-glass-border)] bg-[var(--faserf-nav-bg,color-mix(in_srgb,var(--faserf-surface-2)_82%,transparent))] backdrop-blur-xl motion-reduce:backdrop-blur-none">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {brandIcon && (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_18%,transparent)] text-[var(--faserf-accent,#03a9f4)]">
                {brandIcon}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">{title}</h1>
              {subtitle && (
                <p className="truncate text-[11px] text-[var(--secondary-text-color)]">{subtitle}</p>
              )}
            </div>
          </div>
          {headerActions && (
            <div className="flex max-w-full flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              {headerActions}
            </div>
          )}
        </div>
      </header>

      <main className="@container mx-auto w-full max-w-6xl flex-1 px-3 pt-4 pb-28 sm:px-5 sm:pb-32">
        {banners && <div className="mb-4 space-y-2.5">{banners}</div>}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0"
          >
            {children}
          </motion.div>
        </AnimatePresence>
        <FaserfFooter repoUrl={repoUrl} sponsorUrl={sponsorUrl} showAiNotice={showAiNotice}>
          {footer}
        </FaserfFooter>
      </main>

      <FloatingDock
        tabs={tabs}
        activeTab={activeTab}
        onSelect={onSelectTab}
        autoHide={autoHideDock}
        resetKey={activeTab}
        actionButton={dockActionButton}
      />
    </div>
  );
}
