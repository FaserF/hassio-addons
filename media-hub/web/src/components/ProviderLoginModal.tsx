import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Cookie, KeyRound, Monitor, QrCode, ShieldCheck, UserCheck, X } from "lucide-react";
import { BASE, apiFetch } from "../lib/api";
import { NonLinearLoader } from "../shared/addon_ui";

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
    if (!open || isAuthenticated || !oidc?.enabled || !oidc.force_sso) return;
    if (sessionStorage.getItem("revera_oidc_auto_tried")) return;
    sessionStorage.setItem("revera_oidc_auto_tried", "1");
    void apiFetch<{ url?: string }>(buildOidcLoginUrl())
      .then((res) => {
        if (!res.url) return;
        if (invokeExternalAuth(res.url)) {
          setStatusMsg("Complete sign-in in your browser; Revera will reopen automatically.");
        } else {
          window.location.href = res.url;
        }
      })
      .catch(() => {});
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
      setLoginMode("stream");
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
      setErrorMsg((e as Error).message);
      setBusyProvider(null);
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
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <NonLinearLoader size="xs" label="Loading" />
                <div>
                  <div className="text-sm font-semibold">
                    Sign in with {activeProvider === "spotify" ? "Spotify" : "YouTube Music"}
                  </div>
                  <div className="text-[11px] text-white/55">
                    Direct browser stream — Revera detects your session automatically.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLoginMode("stream")}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    loginMode === "stream" ? "bg-[#1ed760] text-black" : "bg-white/10 text-white/75"
                  }`}
                >
                  <Monitor className="h-3 w-3" /> Browser Stream
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMode("cookie")}
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    loginMode === "cookie" ? "bg-[#1ed760] text-black" : "bg-white/10 text-white/75"
                  }`}
                >
                  <Cookie className="h-3 w-3" /> Quick Cookie
                </button>
                {novncUrl && (
                  <button
                    type="button"
                    onClick={() => setLoginMode("novnc")}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      loginMode === "novnc" ? "bg-white text-black" : "bg-white/10 text-white/75"
                    }`}
                  >
                    noVNC
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveProvider(null)}
                  className="ml-1 rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mx-4 mt-3 rounded-xl border border-red-500/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {loginMode === "stream" ? (
              <div
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    sendStreamEvent({ type: "text", text: e.key });
                  } else {
                    if (e.key === "Backspace" || e.key === "Enter" || e.key === "Tab") e.preventDefault();
                    sendStreamEvent({
                      type: "key",
                      action: "keyDown",
                      key: e.key,
                      code: e.code,
                      keyCode: e.keyCode,
                    });
                  }
                }}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text");
                  if (text) {
                    e.preventDefault();
                    sendStreamEvent({ type: "text", text });
                  }
                }}
                className="relative flex flex-1 items-center justify-center overflow-hidden bg-black outline-none"
              >
                {frameSrc ? (
                  <img
                    ref={imgRef}
                    src={frameSrc}
                    alt="Browser Login Stream"
                    draggable={false}
                    onMouseDown={(e) => {
                      const pt = mapCoords(e.clientX, e.clientY);
                      sendStreamEvent({ type: "mouse", action: "mousePressed", ...pt, button: "left", clickCount: 1 });
                    }}
                    onMouseUp={(e) => {
                      const pt = mapCoords(e.clientX, e.clientY);
                      sendStreamEvent({ type: "mouse", action: "mouseReleased", ...pt, button: "left", clickCount: 1 });
                    }}
                    onWheel={(e) => {
                      const pt = mapCoords(e.clientX, e.clientY);
                      sendStreamEvent({
                        type: "mouse",
                        action: "mouseWheel",
                        ...pt,
                        deltaX: e.deltaX,
                        deltaY: e.deltaY,
                      });
                    }}
                    className="max-h-full max-w-full cursor-pointer object-contain select-none"
                  />
                ) : streamError ? (
                  <div className="flex max-w-sm flex-col items-center gap-3 px-6 text-center text-xs text-red-200">
                    <span>{streamError}</span>
                    <button
                      type="button"
                      onClick={() => setLoginMode("cookie")}
                      className="rounded-full bg-[#1ed760] px-4 py-2 font-bold text-black"
                    >
                      Use Quick Cookie Login
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-xs text-white/60">
                    <NonLinearLoader size="sm" label="Connecting" />
                    <span>Connecting lightweight CDP browser stream...</span>
                  </div>
                )}
              </div>
            ) : loginMode === "cookie" ? (
              <div className="flex flex-1 flex-col justify-center gap-4 p-6">
                <div className="mx-auto w-full max-w-md space-y-3">
                  <h3 className="text-base font-bold text-white">
                    Instant {activeProvider === "spotify" ? "Spotify (sp_dc)" : "YouTube Music (SAPISID)"} Cookie Login
                  </h3>
                  <p className="text-xs text-white/60">
                    Paste your{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#1ed760]">
                      {activeProvider === "spotify" ? "sp_dc" : "SAPISID"}
                    </code>{" "}
                    cookie from your browser DevTools (Application → Cookies).
                  </p>
                  <input
                    value={cookieInput}
                    onChange={(e) => setCookieInput(e.target.value)}
                    placeholder={activeProvider === "spotify" ? "AQB..." : "Paste SAPISID value..."}
                    className="w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-[#1ed760]"
                  />
                  <button
                    type="button"
                    disabled={busyProvider === "cookie" || !cookieInput.trim()}
                    onClick={() => void submitCookieLogin()}
                    className="w-full rounded-full bg-[#1ed760] py-3 text-sm font-bold text-black disabled:opacity-50"
                  >
                    {busyProvider === "cookie" ? "Verifying..." : "Sign In Instantly"}
                  </button>
                </div>
              </div>
            ) : (
              <iframe
                src={novncUrl}
                title="Interactive Provider Login"
                className="h-full w-full flex-1 border-0 bg-black"
              />
            )}
          </>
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
                className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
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
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]" />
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
