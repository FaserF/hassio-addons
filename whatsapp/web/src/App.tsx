import { useCallback, useEffect, useState } from "react";
import { LayoutGrid, MessageCircle, MessageSquare, MoreHorizontal, Send, Shield, SunMoon } from "lucide-react";
import { AddonShell, ModalSheet, ToastBar, type DockTabItem } from "@shared/index";
import { apiFetch } from "./lib/api";
import { useI18n } from "./lib/i18n";
import type { DashboardData, TabId } from "./lib/types";
import { DashboardView } from "./views/DashboardView";
import { ChatsView } from "./views/ChatsView";
import { ModerationView } from "./views/ModerationView";
import { TelegramView } from "./views/TelegramView";
import { MoreSheetView } from "./views/MoreSheetView";

export function App() {
  const { lang, setLang, t } = useI18n();
  const [tab, setTab] = useState<TabId>("dashboard");
  const [sessionId, setSessionId] = useState<string>(() => {
    const p = new URLSearchParams(window.location.search).get("session_id");
    return p || "default";
  });
  const [data, setData] = useState<DashboardData | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    msg: string;
    action: () => Promise<void>;
  } | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("wa_theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("wa_theme", theme);
  }, [theme]);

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

  const tabs: DockTabItem<TabId>[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "chats", label: t("nav.chats", "Chats"), icon: <MessageSquare className="h-4 w-4" /> },
    { id: "moderation", label: "Moderation", icon: <Shield className="h-4 w-4" /> },
    { id: "telegram", label: "Telegram", icon: <Send className="h-4 w-4" /> },
  ];

  const sessions = data?.sessionList?.length ? data.sessionList : [{ id: sessionId, connected: false }];

  return (
    <>
      <AddonShell
        title="WhatsApp Gateway"
        subtitle={data?.isStandalone ? "Standalone Docker" : "Home Assistant"}
        brandIcon={<MessageCircle className="h-5 w-5" />}
        tabs={tabs}
        activeTab={tab}
        onSelectTab={setTab}
        dockActionButton={{
          ariaLabel: "More, Logs & System",
          icon: <MoreHorizontal className="h-5 w-5" />,
          active: moreOpen,
          onClick: () => setMoreOpen(true),
        }}
        headerActions={
          <>
            <select
              aria-label="Session"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="max-w-[120px] truncate rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}
                </option>
              ))}
            </select>
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-2 py-1.5 text-xs font-semibold focus:outline-none"
            >
              <option value="de">DE</option>
              <option value="en">EN</option>
              <option value="it">IT</option>
            </select>
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label="Toggle theme"
              className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] transition-colors hover:bg-white/[0.1]"
            >
              <SunMoon className="h-4 w-4" />
            </button>
          </>
        }
        banners={
          data?.passkeyDetected ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              <strong>{t("shell.passkey_req_title", "WhatsApp Passkey Requirement Detected")}</strong>{" "}
              {t(
                "shell.passkey_req_desc",
                "Remove passkeys in WhatsApp Settings -> Account -> Passkeys to pair this gateway.",
              )}
            </div>
          ) : null
        }
        footer={
          <span>
            WhatsApp Gateway • Session: <strong>{data?.sessionId || sessionId}</strong> (
            {data?.isConnected ? t("dashboard.connected", "Connected") : t("dashboard.disconnected", "Disconnected")})
          </span>
        }
      >
        {tab === "dashboard" && (
          <DashboardView
            data={data}
            sessionId={sessionId}
            onRefresh={fetchDashboard}
            onNotify={notify}
            onConfirm={(title, msg, action) => setConfirmState({ title, msg, action })}
            t={t}
          />
        )}
        {tab === "chats" && <ChatsView sessionId={sessionId} onNotify={notify} t={t} />}
        {tab === "moderation" && <ModerationView sessionId={sessionId} onNotify={notify} t={t} />}
        {tab === "telegram" && <TelegramView sessionId={sessionId} onNotify={notify} t={t} />}
      </AddonShell>

      <ModalSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t("shell.system_properties", "System, Logs & Docs")}
      >
        <MoreSheetView data={data} sessionId={sessionId} onNotify={notify} t={t} />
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

      <ToastBar message={toast?.msg || ""} />
    </>
  );
}
