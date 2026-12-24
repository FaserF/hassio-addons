import { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, Trash2, QrCode, CheckCircle2, WifiOff, Umbrella, Download } from "lucide-react";
import { GlassCard, InfoTooltip, SettingsSection, SettingRow, SettingToggle, SettingSelect } from "@faserf/addon-ui";
import { apiFetch } from "../lib/api";
import type { AutoResponderConfig, DashboardData } from "../lib/types";

interface DashboardViewProps {
  data: DashboardData | null;
  sessionId: string;
  onRefresh: () => void;
  onNotify: (msg: string, isError?: boolean) => void;
  onConfirm: (title: string, msg: string, action: () => Promise<void>) => void;
  t: (k: string, fb?: string) => string;
}

function formatUptime(sec = 0): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function DashboardView({ data, sessionId, onRefresh, onNotify, onConfirm, t }: DashboardViewProps) {
  const [ar, setAr] = useState<AutoResponderConfig>({
    enabled: false,
    directOnly: true,
    oncePerContact: true,
    message: "",
  });

  useEffect(() => {
    apiFetch<AutoResponderConfig>(`api/autoresponder/config?session_id=${encodeURIComponent(sessionId)}`)
      .then((cfg) => setAr((prev) => ({ ...prev, ...cfg })))
      .catch(() => {});
  }, [sessionId]);

  const saveAr = async (next: AutoResponderConfig) => {
    setAr(next);
    try {
      await apiFetch(`api/autoresponder/config?session_id=${encodeURIComponent(sessionId)}`, {
        method: "POST",
        body: JSON.stringify(next),
      });
      onNotify(t("common.settings_saved", "Settings saved"));
    } catch {
      onNotify(t("common.settings_save_failed", "Failed to save settings"), true);
    }
  };

  const stats = data?.stats || {};
  const connected = Boolean(data?.isConnected);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <GlassCard className="min-w-0 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-tight sm:text-base">
            {t("dashboard.connection_status", "Connection Status")}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              connected ? "bg-[var(--faserf-accent-soft)] text-[var(--faserf-accent-strong)]" : "bg-[var(--faserf-warn-soft)] text-[var(--faserf-warn)]"
            }`}
          >
            {connected ? <CheckCircle2 className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {connected
              ? t("dashboard.connected", "Connected")
              : data?.isConnecting
                ? t("dashboard.initializing", "Connecting...")
                : t("dashboard.disconnected", "Disconnected")}
          </span>
        </div>

        {data?.deviceInfo && connected && (
          <div className="mb-4 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] p-3 text-xs">
            <div className="truncate font-semibold">{data.deviceInfo.name || "WhatsApp Account"}</div>
            <div className="truncate text-[var(--secondary-text-color)]">
              +{data.deviceInfo.number || "—"} {data.deviceInfo.status ? `• ${data.deviceInfo.status}` : ""}
            </div>
          </div>
        )}

        {!connected && data?.currentQR && (
          <div className="mb-4 flex flex-col items-center gap-2 rounded-2xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface)] p-4 text-[var(--faserf-text)]">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <QrCode className="h-4 w-4" />
              <span>{t("dashboard.scan_qr", "Scan QR with WhatsApp")}</span>
            </div>
            <img
              src={data.currentQR}
              alt="WhatsApp Pairing QR Code"
              className="aspect-square w-48 max-w-full rounded-lg object-contain sm:w-52"
            />
          </div>
        )}

        {!connected && !data?.currentQR && data?.disconnectReason && (
          <p className="mb-3 break-words rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
            {data.disconnectReason}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            {
              label: t("dashboard.sent", "Sent"),
              val: stats.sentTotal ?? stats.sent ?? 0,
              sub: stats.sent ?? 0,
              tip: t("dashboard.tooltip_sent", "Total outbound WhatsApp messages successfully transmitted."),
            },
            {
              label: t("dashboard.received", "Received"),
              val: stats.receivedTotal ?? stats.received ?? 0,
              sub: stats.received ?? 0,
              tip: t("dashboard.tooltip_received", "Total incoming WhatsApp messages processed."),
            },
            {
              label: t("dashboard.failed", "Failed"),
              val: stats.failedTotal ?? stats.failed ?? 0,
              sub: stats.failed ?? 0,
              tip: t("dashboard.tooltip_failed", "Failed message dispatch attempts."),
            },
          ].map((s) => (
            <div
              key={s.label}
              className="min-w-0 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.03] p-2.5 text-center sm:p-3"
            >
              <div className="truncate text-lg font-bold tabular-nums text-[var(--faserf-accent)] sm:text-xl">
                {s.val}
              </div>
              <div className="truncate text-[11px] text-[var(--secondary-text-color)]">+{s.sub}</div>
              <div className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium">
                <span className="truncate">{s.label}</span>
                <InfoTooltip text={s.tip} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[var(--secondary-text-color)]">
          <span className="inline-flex items-center gap-1">
            {t("dashboard.uptime", "Uptime")}:{" "}
            <strong className="text-[var(--primary-text-color)]">{formatUptime(data?.uptimeSeconds)}</strong>
            <InfoTooltip text={t("dashboard.tooltip_uptime", "Time elapsed since this addon was last started.")} />
          </span>
          <span className="inline-flex items-center gap-1">
            {t("dashboard.reconnections", "Reconnects")}:{" "}
            <strong className="text-[var(--primary-text-color)]">{stats.reconnects ?? 0}</strong>
            <InfoTooltip text={t("dashboard.tooltip_reconnections", "Automatic reconnect attempts to WhatsApp servers.")} />
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.06] px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/[0.12] sm:flex-1"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t("common.refresh", "Refresh")}
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm(
                t("dashboard.restart_confirm_title", "Restart Session"),
                t("dashboard.restart_confirm_msg", "Reconnect the active WhatsApp session?"),
                async () => {
                  await apiFetch("api/session/restart", {
                    method: "POST",
                    body: JSON.stringify({ session_id: sessionId }),
                  });
                  onNotify(t("dashboard.restart_ack", "Session restart triggered"));
                  onRefresh();
                },
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--faserf-accent)]/20 px-3 py-2 text-xs font-semibold text-[var(--faserf-accent-strong)] transition-colors hover:bg-[var(--faserf-accent)]/30 sm:flex-1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm(
                t("dashboard.reset_confirm_title", "Reset Session"),
                t("dashboard.reset_confirm_msg", "Delete stored WhatsApp pairing credentials for this session?"),
                async () => {
                  await apiFetch("session", {
                    method: "DELETE",
                    body: JSON.stringify({ session_id: sessionId }),
                  });
                  onNotify(t("dashboard.reset_completed", "Session reset"));
                  onRefresh();
                },
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset
          </button>
          <a
            href={`api/debug/download?session_id=${encodeURIComponent(sessionId)}`}
            download={`whatsapp-debug-${sessionId}.json`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--faserf-glass-border)] bg-white/[0.06] px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/[0.12]"
          >
            <Download className="h-3.5 w-3.5" />
            Debug
          </a>
        </div>
      </GlassCard>

      <div className="min-w-0 space-y-4">
        <SettingsSection
          title={t("autoresponder.title", "Auto Responder (Away / Vacation)")}
          description={t("autoresponder.subtitle", "Automatically reply to incoming messages during away times.")}
        >
          <SettingRow
            title={t("autoresponder.master_switch", "Enable Auto Responder")}
            subtitle={t("autoresponder.master_switch_hint", "Send automatic replies to incoming messages.")}
            right={
              <SettingToggle
                ariaLabel={t("autoresponder.master_switch", "Enable Auto Responder")}
                checked={ar.enabled}
                onChange={(v) => void saveAr({ ...ar, enabled: v })}
              />
            }
          />
          <SettingRow
            title={t("autoresponder.scope_title", "Scope")}
            right={
              <SettingSelect
                ariaLabel={t("autoresponder.scope_title", "Scope")}
                value={String(ar.directOnly)}
                options={[
                  { value: "true", label: t("autoresponder.direct_only", "Direct Messages Only (1:1)") },
                  { value: "false", label: t("autoresponder.all_chats", "Direct Messages & Groups") },
                ]}
                onChange={(v) => void saveAr({ ...ar, directOnly: v === "true" })}
              />
            }
          />
          <SettingRow
            title={t("autoresponder.frequency_title", "Frequency")}
            right={
              <SettingSelect
                ariaLabel={t("autoresponder.frequency_title", "Frequency")}
                value={String(ar.oncePerContact)}
                options={[
                  { value: "true", label: t("autoresponder.once_per_contact", "Once per contact") },
                  { value: "false", label: t("autoresponder.every_message", "Every message") },
                ]}
                onChange={(v) => void saveAr({ ...ar, oncePerContact: v === "true" })}
              />
            }
          />
          <div className="space-y-2 border-t border-[var(--faserf-glass-border)] px-1 pt-3">
            <label
              htmlFor="ar-reply-msg"
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--primary-text-color)]"
            >
              <Umbrella className="h-3.5 w-3.5 shrink-0 text-[var(--faserf-accent)]" />
              {t("autoresponder.message_label", "Reply Message")}
            </label>
            <textarea
              id="ar-reply-msg"
              rows={2}
              value={ar.message || ""}
              onChange={(e) => setAr({ ...ar, message: e.target.value })}
              onBlur={() => void saveAr(ar)}
              placeholder="I am currently away..."
              className="w-full resize-y rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-xs focus:outline-none"
            />
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}
