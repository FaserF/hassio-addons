import { useCallback, useEffect, useState } from "react";
import {
  Download,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Send,
  Shield,
  SunMoon,
} from "lucide-react";
import {
  AddonShell,
  LangDropdown,
  ModalSheet,
  OfflineStatusBanner,
  ToastBar,
  useNetworkResilience,
  usePerformanceEngine,
  useUrlState,
  type DockTabItem,
  type LangOption,
} from "@shared/index";
import { apiFetch } from "./lib/api";
import { useI18n } from "./lib/i18n";
import { usePwaInstall } from "@shared/usePwaInstall";
import type { DashboardData, TabId } from "./lib/types";
import { DashboardView } from "./views/DashboardView";
import { ChatsView } from "./views/ChatsView";
import { ModerationView } from "./views/ModerationView";
import { TelegramView } from "./views/TelegramView";
import { MoreSheetView } from "./views/MoreSheetView";

const VALID_TABS: ReadonlyArray<TabId> = ["dashboard", "chats", "moderation", "telegram"];
const LANG_OPTIONS: LangOption[] = [
  { code: "de", label: "DE" },
  { code: "en", label: "EN" },
  { code: "it", label: "IT" },
  { code: "fr", label: "FR" },
];
const THEME_CYCLE: ReadonlyArray<"dark" | "light" | "oled"> = ["dark", "light", "oled"];

function readInitialTab(): TabId {
  if (typeof window === "undefined") return "dashboard";
  const rawHash = window.location.hash.replace(/^#/, "").split("?")[0].split("/")[0].toLowerCase();
  if (VALID_TABS.includes(rawHash as TabId)) return rawHash as TabId;
  const qTab = new URLSearchParams(window.location.search).get("tab")?.toLowerCase() ?? "";
  if (VALID_TABS.includes(qTab as TabId)) return qTab as TabId;
  return "dashboard";
}

export function App() {
  const { lang, setLang, t } = useI18n();
  usePerformanceEngine();
  const resilience = useNetworkResilience({
    appId: "whatsapp-gateway",
    healthUrl: "health",
    dynamicFavicon: true,
  });
  const pwa = usePwaInstall();

  const [tab, setTab] = useUrlState<TabId>("tab", readInitialTab());
  const [sessionId, setSessionId] = useUrlState<string>("session_id", "default");
  const [data, setData] = useState<DashboardData | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    msg: string;
    action: () => Promise<void>;
  } | null>(null);
  const [theme, setTheme] = useState<"dark" | "light" | "oled">(() => {
    const saved = localStorage.getItem("wa_theme");
    return saved === "light" || saved === "oled" ? saved : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-faserf-theme", theme);
    localStorage.setItem("wa_theme", theme);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      const next = readInitialTab();
      if (VALID_TABS.includes(next)) setTab(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [setTab]);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, err: isError });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchDashboard = useCallback(() => {
    apiFetch<DashboardData>(`api/dashboard?session_id=${encodeURIComponent(sessionId)}`)
      .then((d) => setData(d))
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    fetchDashboard();
    const timer = window.setInterval(fetchDashboard, 5000);
    return () => window.clearInterval(timer);
  }, [fetchDashboard]);

  const handleInstall = async () => {
    const outcome = await pwa.install();
    if (outcome === "accepted") {
      notify(t("pwa.installed_success", "WhatsApp Gateway installed!"));
    } else if (outcome === "unavailable") {
      notify(t("pwa.already_installed", "Install via your browser menu (Add to Home Screen)."));
    }
  };

  const cycleTheme = () => {
    setTheme((prev) => THEME_CYCLE[(THEME_CYCLE.indexOf(prev) + 1) % THEME_CYCLE.length]);
  };

  const tabs: DockTabItem<TabId>[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "chats", label: t("nav.chats", "Chats"), icon: <MessageSquare className="h-4 w-4" /> },
    { id: "moderation", label: "Moderation", icon: <Shield className="h-4 w-4" /> },
    { id: "telegram", label: "Telegram", icon: <Send className="h-4 w-4" /> },
  ];

  const sessions = data?.sessionList?.length ? data.sessionList : [{ id: sessionId, connected: false }];
  const activeTab: TabId = VALID_TABS.includes(tab) ? tab : "dashboard";

  return (
    <>
      <AddonShell
        title="WhatsApp Gateway"
        subtitle={data?.isStandalone ? "Standalone Docker" : "Home Assistant"}
        brandIcon={<MessageCircle className="h-5 w-5" />}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={setTab}
        repoUrl="https://github.com/FaserF/hassio-addons"
        sponsorUrl="https://github.com/sponsors/FaserF"
        dockActionButton={{
          ariaLabel: "More, Logs & System",
          icon: <MoreHorizontal className="h-5 w-5" />,
          active: moreOpen,
          onClick: () => setMoreOpen(true),
        }}
        headerActions={
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            {pwa.canInstall && (
              <button
                type="button"
                onClick={() => void handleInstall()}
                aria-label={t("pwa.install_btn", "Install App")}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[var(--faserf-accent)] px-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t("pwa.install_btn", "Install")}</span>
              </button>
            )}
            <select
              aria-label="Session"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="h-8 max-w-[110px] truncate rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-2 text-xs font-semibold focus:outline-none sm:max-w-[140px] sm:px-2.5"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}
                </option>
              ))}
            </select>
            <LangDropdown
              value={lang}
              languages={LANG_OPTIONS}
              onChange={(code) => setLang(code)}
            />
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Theme: ${theme}`}
              title={`Theme: ${theme}`}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] transition-colors hover:bg-white/[0.1]"
            >
              <SunMoon className="h-4 w-4" />
            </button>
          </div>
        }
        banners={
          <>
            <OfflineStatusBanner
              status={resilience.status}
              queuedCount={resilience.queuedCount}
              secondsToRetry={resilience.secondsToRetry}
              isRetrying={resilience.isRetrying}
              onRetryNow={() => void resilience.retryNow()}
            />
            {data?.passkeyDetected ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                <strong>{t("shell.passkey_req_title", "WhatsApp Passkey Requirement Detected")}</strong>{" "}
                {t(
                  "shell.passkey_req_desc",
                  "Remove passkeys in WhatsApp Settings -> Account -> Passkeys to pair this gateway.",
                )}
              </div>
            ) : null}
          </>
        }
        footer={
          <span>
            WhatsApp Gateway • Session: <strong>{data?.sessionId || sessionId}</strong> (
            {data?.isConnected ? t("dashboard.connected", "Connected") : t("dashboard.disconnected", "Disconnected")})
          </span>
        }
      >
        {activeTab === "dashboard" && (
          <DashboardView
            data={data}
            sessionId={sessionId}
            onRefresh={fetchDashboard}
            onNotify={notify}
            onConfirm={(title, msg, action) => setConfirmState({ title, msg, action })}
            t={t}
          />
        )}
        {activeTab === "chats" && <ChatsView sessionId={sessionId} onNotify={notify} t={t} />}
        {activeTab === "moderation" && <ModerationView sessionId={sessionId} onNotify={notify} t={t} />}
        {activeTab === "telegram" && <TelegramView sessionId={sessionId} onNotify={notify} t={t} />}
      </AddonShell>

      <ModalSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t("shell.system_properties", "System, Logs & Docs")}
      >
        <MoreSheetView
          data={data}
          sessionId={sessionId}
          onNotify={notify}
          pwa={pwa}
          onInstallPwa={() => void handleInstall()}
          t={t}
        />
      </ModalSheet>

      <ModalSheet
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        title={confirmState?.title || "Confirm"}
        maxWidthClass="max-w-md"
      >
        <p className="mb-4 text-xs text-[var(--secondary-text-color)]">{confirmState?.msg}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmState(null)}
            className="rounded-xl border border-[var(--faserf-glass-border)] px-3.5 py-2 text-xs font-semibold"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={() => {
              const act = confirmState?.action;
              setConfirmState(null);
              if (act) void act();
            }}
            className="rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white"
          >
            {t("common.confirm", "Confirm")}
          </button>
        </div>
      </ModalSheet>

      <ToastBar message={toast?.msg || ""} variant={toast?.err ? "error" : "success"} />
    </>
  );
}
