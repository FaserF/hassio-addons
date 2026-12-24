import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, RefreshCw, ShieldCheck, Smartphone, Tv, UserCheck } from "lucide-react";
import { apiFetch } from "../lib/api";
import { NonLinearLoader } from "@faserf/addon-ui";

interface TvQrSession {
  token: string;
  user_code: string;
  approve_url: string;
  qr_png_base64: string;
  expires_in: number;
}

interface TvLoginGateProps {
  guestEnabled: boolean;
  onAuthenticated: () => Promise<void> | void;
  onExitTv: () => void;
}

export function TvLoginGate({ guestEnabled, onAuthenticated, onExitTv }: TvLoginGateProps) {
  const [session, setSession] = useState<TvQrSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [expired, setExpired] = useState(false);
  const [guestBusy, setGuestBusy] = useState(false);

  const createSession = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    setExpired(false);
    try {
      const res = await apiFetch<TvQrSession>("/api/v1/auth/tv-qr/create", { method: "POST" });
      setSession(res);
    } catch (e) {
      setErrorMsg((e as Error).message || "Could not generate TV sign-in QR code");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void createSession();
  }, [createSession]);

  useEffect(() => {
    if (!session?.token || expired) return;
    let cancelled = false;
    let timer = 0;
    const poll = async () => {
      let delayMs = 3000;
      try {
        const res = await apiFetch<{ status: string }>(
          `/api/v1/auth/tv-qr/poll?token=${encodeURIComponent(session.token)}`
        );
        if (cancelled) return;
        if (res.status === "approved") {
          await onAuthenticated();
          return;
        }
        if (res.status === "expired") {
          setExpired(true);
          return;
        }
      } catch {
        delayMs = 8000;
      }
      if (!cancelled) {
        timer = window.setTimeout(() => void poll(), delayMs);
      }
    };
    timer = window.setTimeout(() => void poll(), 2000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [session?.token, expired, onAuthenticated]);

  const handleGuest = async () => {
    setGuestBusy(true);
    setErrorMsg("");
    try {
      await apiFetch("/api/v1/auth/guest", { method: "POST" });
      await onAuthenticated();
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setGuestBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--faserf-bg)] p-6 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(30,215,96,0.16),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.14),transparent_45%)]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="glass-panel relative grid w-full max-w-3xl grid-cols-1 items-center gap-8 rounded-3xl border border-white/15 bg-white/[0.06] p-8 backdrop-blur-2xl md:grid-cols-[auto_1fr]"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="grid h-60 w-60 place-items-center overflow-hidden rounded-3xl bg-white p-3 shadow-2xl">
            {loading ? (
              <NonLinearLoader size="md" label="Generating QR" className="[--faserf-accent:var(--faserf-accent)]" />
            ) : session?.qr_png_base64 && !expired ? (
              <img
                src={`data:image/png;base64,${session.qr_png_base64}`}
                alt="TV Sign-In QR Code"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-center text-xs font-medium text-black/70">
                <RefreshCw className="h-6 w-6" />
                <span>{expired ? "QR code expired" : "QR unavailable"}</span>
              </div>
            )}
          </div>
          {session?.user_code && !expired && (
            <div className="rounded-xl border border-white/15 bg-black/50 px-4 py-1.5 font-mono text-lg font-bold tracking-[0.22em] text-[var(--faserf-accent)]">
              {session.user_code}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--faserf-accent)]/20 text-[var(--faserf-accent)]">
              <Tv className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Sign in on TV</h1>
              <p className="text-sm text-white/65">Scan the QR code with your phone to pair this TV</p>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-red-500/35 bg-red-500/15 px-4 py-2.5 text-xs text-red-200">
              {errorMsg}
            </div>
          )}

          {!expired && !loading && session && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-white/75">
              <NonLinearLoader size="xs" label="Waiting" className="[--faserf-accent:var(--faserf-accent)]" />
              <span>Waiting for approval on your phone…</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              data-tv-focusable="true"
              onClick={() => void createSession()}
              className="tv-focus inline-flex items-center gap-2 rounded-full bg-white/12 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <RefreshCw className="h-4 w-4" /> New QR Code
            </button>
            {guestEnabled && (
              <button
                type="button"
                data-tv-focusable="true"
                disabled={guestBusy}
                onClick={() => void handleGuest()}
                className="tv-focus inline-flex items-center gap-2 rounded-full bg-[var(--faserf-accent)] px-5 py-2.5 text-sm font-bold text-black hover:brightness-105 disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" /> Continue as Guest
              </button>
            )}
            <button
              type="button"
              data-tv-focusable="true"
              onClick={onExitTv}
              className="tv-focus inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-2.5 text-sm font-medium text-white/85 hover:bg-white/10"
            >
              <Smartphone className="h-4 w-4" /> Standard Sign-In
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

interface TvPairApproveModalProps {
  token: string;
  displayName: string;
  onApproved: () => void;
  onCancel: () => void;
}

export function TvPairApproveModal({ token, displayName, onApproved, onCancel }: TvPairApproveModalProps) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const approve = async () => {
    setBusy(true);
    setErrorMsg("");
    try {
      await apiFetch("/api/v1/auth/tv-qr/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setDone(true);
      window.setTimeout(onApproved, 800);
    } catch (e) {
      setErrorMsg((e as Error).message || "Could not approve TV sign-in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-panel w-full max-w-sm space-y-4 rounded-3xl border border-white/15 bg-white/[0.08] p-6 text-center text-white backdrop-blur-2xl"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--faserf-accent)]/20 text-[var(--faserf-accent)]">
          {done ? <CheckCircle2 className="h-7 w-7" /> : <Tv className="h-7 w-7" />}
        </div>
        <div>
          <h2 className="text-lg font-bold">{done ? "TV Paired" : "Approve TV Sign-In?"}</h2>
          <p className="mt-1 text-xs text-white/70">
            {done
              ? "Your TV is now signing in automatically."
              : `Sign in your TV to Revera Media Hub as ${displayName}.`}
          </p>
        </div>
        {errorMsg && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
            {errorMsg}
          </div>
        )}
        {!done && (
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-full bg-white/10 py-2.5 text-sm font-medium text-white hover:bg-white/15"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void approve()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--faserf-accent)] py-2.5 text-sm font-bold text-black hover:brightness-105 disabled:opacity-60"
            >
              {busy ? <NonLinearLoader size="xs" label="Approving" /> : <ShieldCheck className="h-4 w-4" />}
              Approve TV
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
