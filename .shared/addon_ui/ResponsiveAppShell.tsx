import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { FloatingDock, type DockTabItem } from "./FloatingDock";

export interface SidebarNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: ReactNode;
  badge?: string | number;
  active?: boolean;
  onClick?: () => void;
}

export interface SidebarNavGroup<T extends string = string> {
  id: string;
  label?: string;
  items: ReadonlyArray<SidebarNavItem<T>>;
}

export interface ResponsiveAppShellProps<T extends string = string> {
  brandTitle: string;
  brandSubtitle?: string;
  brandIcon?: ReactNode;
  navItems: ReadonlyArray<SidebarNavItem<T>>;
  navGroups?: ReadonlyArray<SidebarNavGroup<T>>;
  secondaryNavItems?: ReadonlyArray<SidebarNavItem<string>>;
  dockTabs: ReadonlyArray<DockTabItem<T>>;
  activeTab: T;
  onSelectTab: (id: T) => void;
  sidebarFooter?: ReactNode;
  headerLeft?: ReactNode;
  headerActions?: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  banners?: ReactNode;
  /** Single statusPill slot - zero stacked banners */
  statusPill?: ReactNode;
  backdrop?: ReactNode;
  rightDrawer?: ReactNode;
  rightDrawerOpen?: boolean;
  rightDrawerWidthClass?: string;
  bottomBar?: ReactNode;
  mobileMiniBar?: ReactNode;
  autoHideDock?: boolean;
  hideMiniPlayerOnScroll?: boolean;
  dockActionButton?: {
    ariaLabel: string;
    icon: ReactNode;
    active?: boolean;
    onClick: () => void;
  };
  density?: "comfortable" | "compact";
  amoled?: boolean;
  /** Must be ≤ 4 primary tabs; each requires visible text label */
  maxTabs?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Standardized FaserF responsive application shell:
 * - Desktop (>= lg): Collapsible sidebar + sticky translucent header
 *   + fluid main canvas + optional collapsible right drawer + persistent bottom bar.
 * - Mobile (< lg): Sticky compact header + fluid canvas + optional mini-bar + FloatingDock.
 */
export function ResponsiveAppShell<T extends string>({
  brandTitle,
  brandSubtitle,
  brandIcon,
  navItems,
  navGroups,
  secondaryNavItems = [],
  dockTabs,
  activeTab,
  onSelectTab,
  sidebarFooter,
  headerLeft,
  headerActions,
  pageTitle,
  pageSubtitle,
  banners,
  backdrop,
  rightDrawer,
  rightDrawerOpen = false,
  rightDrawerWidthClass = "w-80 xl:w-96",
  bottomBar,
  mobileMiniBar,
  autoHideDock = true,
  hideMiniPlayerOnScroll = false,
  dockActionButton,
  density = "comfortable",
  amoled = false,
  className = "",
  children,
}: ResponsiveAppShellProps<T>) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  return (
    <div
      data-density={density}
      data-faserf-density={density}
      data-faserf-oled={amoled ? "" : undefined}
      className={`relative flex h-dvh w-full flex-col overflow-hidden bg-[var(--faserf-bg)] text-[var(--faserf-text)] ${className}`}
    >
      {/* // @allow-inline-overlay — non-interactive ambient backdrop layer */}
      {backdrop && <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">{backdrop}</div>}

      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop & Tablet (>=641px) Collapsible Glass Sidebar */}
        <aside
          className={`hidden shrink-0 flex-col border-e border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-1,var(--faserf-glass-bg))] backdrop-blur-2xl transition-[width] duration-200 motion-reduce:transition-none motion-reduce:backdrop-blur-none min-[641px]:flex ${
            sidebarCollapsed ? "w-[74px]" : "w-60 xl:w-64"
          }`}
        >
          <div className="flex h-16 items-center justify-between gap-2 px-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              {brandIcon && (
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklch,var(--faserf-accent)_18%,transparent)] text-[var(--faserf-accent)]">
                  {brandIcon}
                </div>
              )}
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold tracking-tight">{brandTitle}</div>
                  {brandSubtitle && (
                    <div className="truncate text-[10px] text-[var(--faserf-text-muted)]">{brandSubtitle}</div>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-lg text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <nav className="faserf-touch-scroll flex-1 space-y-1 overflow-y-auto px-2.5 py-2" aria-label="Main navigation">
            {navGroups && navGroups.length > 0
              ? navGroups.map((group, gIdx) => (
                  <div key={group.id} className={gIdx > 0 ? "mt-4 border-t border-[var(--faserf-glass-border)] pt-3" : ""}>
                    {!sidebarCollapsed && group.label && (
                      <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--faserf-text-subtle)]">
                        {group.label}
                      </div>
                    )}
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const isActive = item.active ?? item.id === activeTab;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => (item.onClick ? item.onClick() : onSelectTab(item.id))}
                            title={sidebarCollapsed ? item.label : undefined}
                            aria-current={isActive ? "page" : undefined}
                            className={`group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                              isActive
                                ? "bg-[color-mix(in_oklch,var(--faserf-accent)_18%,transparent)] text-[var(--faserf-text)] shadow-[inset_0_1px_0_var(--faserf-glass-highlight)]"
                                : "text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)]"
                            } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
                          >
                            <span className={`shrink-0 ${isActive ? "text-[var(--faserf-accent)]" : ""}`}>{item.icon}</span>
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                            {!sidebarCollapsed && item.badge !== undefined && (
                              <span className="ms-auto rounded-full bg-[var(--faserf-glass-surface-2)] px-2 py-0.5 text-[10px] font-bold">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              : navItems.map((item) => {
                  const isActive = item.active ?? item.id === activeTab;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (item.onClick ? item.onClick() : onSelectTab(item.id))}
                      title={sidebarCollapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                        isActive
                          ? "bg-[color-mix(in_oklch,var(--faserf-accent)_18%,transparent)] text-[var(--faserf-text)] shadow-[inset_0_1px_0_var(--faserf-glass-highlight)]"
                          : "text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)]"
                      } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
                    >
                      <span className={`shrink-0 ${isActive ? "text-[var(--faserf-accent)]" : ""}`}>{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      {!sidebarCollapsed && item.badge !== undefined && (
                        <span className="ms-auto rounded-full bg-[var(--faserf-glass-surface-2)] px-2 py-0.5 text-[10px] font-bold">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

            {secondaryNavItems.length > 0 && (
              <div className="my-3 border-t border-[var(--faserf-glass-border)] pt-3">
                {secondaryNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-glass-surface-2)] hover:text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                      sidebarCollapsed ? "justify-center px-0" : ""
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    {!sidebarCollapsed && item.badge !== undefined && (
                      <span className="ms-auto rounded-full bg-[var(--faserf-glass-surface-2)] px-2 py-0.5 text-[10px]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </nav>

          {sidebarFooter && <div className="border-t border-[var(--faserf-glass-border)] p-3">{sidebarFooter}</div>}
        </aside>

        {/* Center Column: Header + Scrollable Canvas */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <header
            style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
            className="sticky top-0 z-20 flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-1,var(--faserf-glass-bg))] px-3 backdrop-blur-2xl sm:min-h-16 sm:px-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="flex items-center gap-2 lg:hidden">
                {brandIcon && (
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklch,var(--faserf-accent)_18%,transparent)] text-[var(--faserf-accent)]">
                    {brandIcon}
                  </div>
                )}
              </div>
              {headerLeft ?? (
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">{pageTitle ?? brandTitle}</h1>
                  {(pageSubtitle ?? brandSubtitle) && (
                    <p className="truncate text-xs text-[var(--faserf-text-muted)]">{pageSubtitle ?? brandSubtitle}</p>
                  )}
                </div>
              )}
            </div>
            {/* Tablet/Desktop Top Pill Nav (641px..1023px before sidebar appears) */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-1 rounded-full border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-2,var(--faserf-surface-2))] p-1 min-[641px]:flex lg:hidden"
            >
              {navItems.map((item) => {
                const isActive = item.active ?? item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => (item.onClick ? item.onClick() : onSelectTab(item.id))}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                      isActive
                        ? "bg-[var(--faserf-accent-soft)] text-[var(--faserf-accent-text)]"
                        : "text-[var(--faserf-text-muted)] hover:text-[var(--faserf-text)]"
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            {headerActions && <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">{headerActions}</div>}
          </header>

          <main
            ref={mainRef}
            className={`faserf-touch-scroll flex-1 overflow-y-auto px-3 pt-4 sm:px-5 lg:px-6 ${
              mobileMiniBar ? "pb-40 lg:pb-6" : "pb-28 lg:pb-6"
            }`}
          >
            {banners && <div className="mb-4 space-y-2.5">{banners}</div>}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Desktop Optional Collapsible Right Drawer */}
        <AnimatePresence initial={false}>
          {rightDrawer && rightDrawerOpen && (
            <motion.aside
              key="right-drawer"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hidden shrink-0 overflow-hidden border-l border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-1,var(--faserf-glass-bg))] backdrop-blur-2xl lg:flex lg:flex-col"
            >
              <div className={`flex h-full flex-col overflow-hidden ${rightDrawerWidthClass}`}>{rightDrawer}</div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Persistent Bottom Player / Status Bar */}
      {bottomBar && (
        <div className="relative z-30 hidden shrink-0 border-t border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-3,var(--faserf-glass-elevated))] backdrop-blur-2xl lg:block">
          {bottomBar}
        </div>
      )}

      {/* Mobile FloatingDock with docked Liquid Glass miniPlayerSlot (<=640px) */}
      <div className="min-[641px]:hidden">
        <FloatingDock
          tabs={dockTabs}
          activeTab={activeTab}
          onSelect={onSelectTab}
          autoHide={autoHideDock}
          hideMiniPlayerOnScroll={hideMiniPlayerOnScroll}
          scrollContainerRef={mainRef}
          resetKey={activeTab}
          actionButton={dockActionButton}
          miniPlayerSlot={mobileMiniBar}
        />
      </div>
    </div>
  );
}
