import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, KeyRound, QrCode, ShieldCheck, UserCheck, X } from "lucide-react";
import { BASE, apiFetch } from "../lib/api";
import { NonLinearLoader } from "@faserf/addon-ui";
import { ProviderActiveLoginView } from "./ProviderActiveLoginView";

export interface OidcConfig {
  enabled: boolean;
  force_sso?: boolean;
  seamless_sso?: boolean;
  provider_name?: string;
}

interface ProviderLoginModalProps {
  open: boolean;
  guestEnabled: boolean;
  isAuthenticated?: boolean;
  initialProvider?: "spotify" | "youtube_music" | null;
  oidc?: OidcConfig;
  onClose?: () => void;
  onAuthenticated: () => Promise<void> | void;
  onShowPassQr?: () => void;
}

export function ProviderLoginModal({
  open,
  guestEnabled,
  isAuthenticated = false,
  initialProvider = null,
  oidc,
  onClose,
  onAuthenticated,
  onShowPassQr,
}: ProviderLoginModalProps) {
  const [activeProvider, setActiveProvider] = useState<"spotify" | "youtube_music" | null>(null);
  const [loginMode, setLoginMode] = useState<"stream" | "cookie" | "novnc">("stream");
  const [novncUrl, setNovncUrl] = useState("");
  const [frameSrc, setFrameSrc] = useState("");
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({ w: 980, h: 720 });
  const [cookieInput, setCookieInput] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [streamError, setStreamError] = useState("");
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const oidcInFlightRef = useRef(false);

  const getNativeBridge = () =>
    (window as unknown as { ReveraNative?: { openExternalAuth?: (url: string) => void } }).ReveraNative;

  const hasExternalAuth = () => typeof getNativeBridge()?.openExternalAuth === "function";

  const invokeExternalAuth = (url: string): boolean => {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.openExternalAuth === "function") {
      bridge.openExternalAuth(url);
      return true;
    }
    return false;
  };

  const buildOidcLoginUrl = () => {
    const tvPair =
      new URLSearchParams(window.location.search).get("tv_pair") ||
      sessionStorage.getItem("revera_tv_pair") ||
      "";
    if (tvPair) sessionStorage.setItem("revera_tv_pair", tvPair);
    if (hasExternalAuth()) {
      const next = tvPair ? `/?tv_pair=${encodeURIComponent(tvPair)}` : "/";
      const handoff = tvPair ? `/api/v1/auth/native-handoff?next=${encodeURIComponent(next)}` : "/api/v1/auth/native-handoff";
      return `/api/v1/auth/oidc/login?redirect_after=${encodeURIComponent(handoff)}`;
    }
    if (tvPair) {
      return `/api/v1/auth/oidc/login?redirect_after=${encodeURIComponent(`/?tv_pair=${tvPair}`)}`;
    }
    return "/api/v1/auth/oidc/login";
  };

  useEffect(() => {
    if (isAuthenticated) {
      sessionStorage.removeItem("revera_oidc_auto_tried");
      return;
    }
    if (!open || !oidc?.enabled || !oidc.force_sso) return;
    if (oidcInFlightRef.current || sessionStorage.getItem("revera_oidc_auto_tried")) return;
    oidcInFlightRef.current = true;
    sessionStorage.setItem("revera_oidc_auto_tried", "1");
    void apiFetch<{ url?: string }>(buildOidcLoginUrl())
      .then((res) => {
        if (!res.url) {
          sessionStorage.removeItem("revera_oidc_auto_tried");
          return;
        }
        if (invokeExternalAuth(res.url)) {
          setStatusMsg("Complete sign-in in your browser; Revera will reopen automatically.");
        } else {
          window.location.href = res.url;
        }
      })
      .catch(() => {
        sessionStorage.removeItem("revera_oidc_auto_tried");
      })
      .finally(() => {
        oidcInFlightRef.current = false;
      });
  }, [open, isAuthenticated, oidc]);

  useEffect(() => {
    if (!open || !initialProvider) return;
    void startProviderLogin(initialProvider);
  }, [open, initialProvider]);

  useEffect(() => {
    if (!open || !activeProvider) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await apiFetch<{ authenticated: boolean; display_name?: string }>(
          `/api/v1/auth/provider-login/poll?provider=${activeProvider}`
        );
        if (!cancelled && res.authenticated) {
          setStatusMsg(`Signed in as ${res.display_name || activeProvider}`);
          setActiveProvider(null);
          await onAuthenticated();
        }
      } catch (e) {
        if (!cancelled) {
          setErrorMsg((e as Error).message);
          setActiveProvider(null);
        }
      }
    };
    const timer = window.setInterval(poll, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, activeProvider, onAuthenticated]);

  useEffect(() => {
    if (!open || !activeProvider || loginMode !== "stream") {
      wsRef.current?.close();
      wsRef.current = null;
      return;
    }
    setStreamError("");
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${wsProto}//${window.location.host}${BASE}/api/v1/auth/provider-login/stream`);
    wsRef.current = ws;
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as { type?: string; data?: string; width?: number; height?: number };
        if (msg.type === "frame" && msg.data) {
          setStreamError("");
          setFrameSrc(`data:image/jpeg;base64,${msg.data}`);
          if (msg.width && msg.height) setFrameSize({ w: msg.width, h: msg.height });
        }
      } catch {
        // ignore malformed frame
      }
    };
    ws.onerror = () => setStreamError("Browser stream failed to connect. Use Quick Cookie or retry.");
    ws.onclose = (ev) => {
      if (ev.code && ev.code !== 1000 && ev.code !== 1005) {
        setStreamError("Browser stream closed unexpectedly. Use Quick Cookie or retry.");
      }
    };
    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [open, activeProvider, loginMode]);

  if (!open) return null;

  const sendStreamEvent = (payload: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  const mapCoords = (clientX: number, clientY: number) => {
    const el = imgRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: Math.round(((clientX - rect.left) / Math.max(rect.width, 1)) * frameSize.w),
      y: Math.round(((clientY - rect.top) / Math.max(rect.height, 1)) * frameSize.h),
    };
  };

  const startProviderLogin = async (provider: "spotify" | "youtube_music") => {
    setBusyProvider(provider);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await apiFetch<{ novnc_url: string; novnc_enabled: boolean }>(
        "/api/v1/auth/provider-login/start",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider }),
        }
      );
      setNovncUrl(res.novnc_enabled ? `${BASE}/${res.novnc_url}` : "");
      const isTouchDevice =
        typeof window !== "undefined" &&
        (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      setLoginMode(isTouchDevice ? "cookie" : "stream");
      setActiveProvider(provider);
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setBusyProvider(null);
    }
  };

  const submitCookieLogin = async () => {
    if (!activeProvider || !cookieInput.trim()) return;
    setBusyProvider("cookie");
    setErrorMsg("");
    try {
      const res = await apiFetch<{ authenticated: boolean; display_name?: string }>(
        "/api/v1/auth/provider-login/cookies",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider: activeProvider, cookie_value: cookieInput.trim() }),
        }
      );
      if (res.authenticated) {
        setStatusMsg(`Signed in as ${res.display_name || activeProvider}`);
        setActiveProvider(null);
        setCookieInput("");
        await onAuthenticated();
      } else {
        setErrorMsg("Cookie accepted, but profile detection failed. Verify cookie value.");
      }
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setBusyProvider(null);
    }
  };

  const startOidcLogin = async () => {
    if (oidcInFlightRef.current) return;
    oidcInFlightRef.current = true;
    setBusyProvider("oidc");
    setErrorMsg("");
    try {
      const res = await apiFetch<{ url?: string }>(buildOidcLoginUrl());
      if (!res.url) throw new Error("OIDC authorization URL unavailable");
      if (invokeExternalAuth(res.url)) {
        setStatusMsg("Complete sign-in in your browser; Revera will reopen automatically.");
        setBusyProvider(null);
      } else {
        window.location.href = res.url;
      }
    } catch (e) {
      sessionStorage.removeItem("revera_oidc_auto_tried");
      setErrorMsg((e as Error).message);
      setBusyProvider(null);
    } finally {
      oidcInFlightRef.current = false;
    }
  };

  const handleGuest = async () => {
    setBusyProvider("guest");
    setErrorMsg("");
    try {
      await apiFetch("/api/v1/auth/guest", { method: "POST" });
      await onAuthenticated();
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setBusyProvider(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-2xl md:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        className={`glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${
          activeProvider ? "h-[88vh] w-full max-w-4xl" : "w-full max-w-md p-6"
        }`}
      >
        {activeProvider ? (
          <ProviderActiveLoginView
            activeProvider={activeProvider}
            loginMode={loginMode}
            novncUrl={novncUrl}
            frameSrc={frameSrc}
            cookieInput={cookieInput}
            errorMsg={errorMsg}
            streamError={streamError}
            busyProvider={busyProvider}
            imgRef={imgRef}
            onSetLoginMode={setLoginMode}
            onBack={() => setActiveProvider(null)}
            onCookieInputChange={setCookieInput}
            onSubmitCookie={submitCookieLogin}
            onSendStreamEvent={sendStreamEvent}
            onMapCoords={mapCoords}
          />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={`${BASE}/icon.png`} alt="Revera" className="h-11 w-11 rounded-2xl object-cover" />
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    {isAuthenticated ? "Link Media Accounts" : "Revera Media Hub"}
                  </h2>
                  <p className="text-xs text-white/55">
                    {isAuthenticated
                      ? "Connect Spotify & YouTube Music on your server — keeps your HA SSO session active"
                      : "Sign in with your streaming or SSO account"}
                  </p>
                </div>
              </div>
              {onClose && (
                <button
                  onClick={onClose}
                  className="rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4" /> {statusMsg}
              </div>
            )}

            <div className="space-y-3">
              {!isAuthenticated && oidc?.enabled && (
                <button
                  disabled={busyProvider !== null}
                  onClick={startOidcLogin}
                  className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                >
                  {busyProvider === "oidc" ? <NonLinearLoader size="xs" label="Signing in" /> : <KeyRound className="h-4 w-4" />}
                  {oidc.provider_name || "SSO via OIDC"}
                </button>
              )}

              <button
                disabled={busyProvider !== null}
                onClick={() => startProviderLogin("spotify")}
                className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--faserf-accent)] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
              >
                {busyProvider === "spotify" ? <NonLinearLoader size="xs" label="Connecting" /> : <ShieldCheck className="h-4 w-4" />}
                Continue with Spotify
              </button>

              <button
                disabled={busyProvider !== null}
                onClick={() => startProviderLogin("youtube_music")}
                className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60"
              >
                {busyProvider === "youtube_music" ? (
                  <NonLinearLoader size="xs" label="Connecting" />
                ) : (
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--faserf-err)]" />
                )}
                Continue with YouTube Music
              </button>

              {isAuthenticated && onShowPassQr && (
                <button
                  disabled={busyProvider !== null}
                  onClick={onShowPassQr}
                  className="revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60"
                >
                  <QrCode className="h-4 w-4" /> Sync from Revera Android App (QR)
                </button>
              )}

              {!isAuthenticated && guestEnabled && (
                <button
                  disabled={busyProvider !== null}
                  onClick={handleGuest}
                  className="revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Continue in Anonymous Guest Mode
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
