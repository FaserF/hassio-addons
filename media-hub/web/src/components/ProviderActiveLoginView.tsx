import type { RefObject } from "react";
import { Cookie, Monitor, X } from "lucide-react";
import { NonLinearLoader } from "@faserf/addon-ui";

interface ProviderActiveLoginViewProps {
  activeProvider: "spotify" | "youtube_music";
  loginMode: "stream" | "cookie" | "novnc";
  novncUrl: string;
  frameSrc: string;
  cookieInput: string;
  errorMsg: string;
  streamError: string;
  busyProvider: string | null;
  imgRef: RefObject<HTMLImageElement | null>;
  onSetLoginMode: (mode: "stream" | "cookie" | "novnc") => void;
  onBack: () => void;
  onCookieInputChange: (value: string) => void;
  onSubmitCookie: () => Promise<void>;
  onSendStreamEvent: (payload: Record<string, unknown>) => void;
  onMapCoords: (clientX: number, clientY: number) => { x: number; y: number };
}

export function ProviderActiveLoginView({
  activeProvider,
  loginMode,
  novncUrl,
  frameSrc,
  cookieInput,
  errorMsg,
  streamError,
  busyProvider,
  imgRef,
  onSetLoginMode,
  onBack,
  onCookieInputChange,
  onSubmitCookie,
  onSendStreamEvent,
  onMapCoords,
}: ProviderActiveLoginViewProps) {
  return (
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
            onClick={() => onSetLoginMode("stream")}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
              loginMode === "stream" ? "bg-[var(--faserf-accent)] text-black" : "bg-white/10 text-white/75"
            }`}
          >
            <Monitor className="h-3 w-3" /> Browser Stream
          </button>
          <button
            type="button"
            onClick={() => onSetLoginMode("cookie")}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
              loginMode === "cookie" ? "bg-[var(--faserf-accent)] text-black" : "bg-white/10 text-white/75"
            }`}
          >
            <Cookie className="h-3 w-3" /> Quick Cookie
          </button>
          {novncUrl && (
            <button
              type="button"
              onClick={() => onSetLoginMode("novnc")}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                loginMode === "novnc" ? "bg-white text-black" : "bg-white/10 text-white/75"
              }`}
            >
              noVNC
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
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
              onSendStreamEvent({ type: "text", text: e.key });
            } else {
              if (e.key === "Backspace" || e.key === "Enter" || e.key === "Tab") e.preventDefault();
              onSendStreamEvent({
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
              onSendStreamEvent({ type: "text", text });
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
                const pt = onMapCoords(e.clientX, e.clientY);
                onSendStreamEvent({ type: "mouse", action: "mousePressed", ...pt, button: "left", clickCount: 1 });
              }}
              onMouseUp={(e) => {
                const pt = onMapCoords(e.clientX, e.clientY);
                onSendStreamEvent({ type: "mouse", action: "mouseReleased", ...pt, button: "left", clickCount: 1 });
              }}
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (!t) return;
                const pt = onMapCoords(t.clientX, t.clientY);
                onSendStreamEvent({ type: "mouse", action: "mousePressed", ...pt, button: "left", clickCount: 1 });
                onSendStreamEvent({ type: "mouse", action: "mouseReleased", ...pt, button: "left", clickCount: 1 });
              }}
              onWheel={(e) => {
                const pt = onMapCoords(e.clientX, e.clientY);
                onSendStreamEvent({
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
                onClick={() => onSetLoginMode("cookie")}
                className="rounded-full bg-[var(--faserf-accent)] px-4 py-2 font-bold text-black"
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
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[var(--faserf-accent)]">
                {activeProvider === "spotify" ? "sp_dc" : "SAPISID"}
              </code>{" "}
              cookie from your browser DevTools (Application → Cookies).
            </p>
            <input
              value={cookieInput}
              onChange={(e) => onCookieInputChange(e.target.value)}
              placeholder={activeProvider === "spotify" ? "AQB..." : "Paste SAPISID value..."}
              className="w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-[var(--faserf-accent)]"
            />
            <button
              type="button"
              disabled={busyProvider === "cookie" || !cookieInput.trim()}
              onClick={() => void onSubmitCookie()}
              className="w-full rounded-full bg-[var(--faserf-accent)] py-3 text-sm font-bold text-black disabled:opacity-50"
            >
              {busyProvider === "cookie" ? "Verifying & binding to SSO..." : "Sign In & Bind to SSO"}
            </button>
            <p className="text-center text-[11px] text-white/45">
              Saved securely on your server and linked to your HA SSO account across all devices.
            </p>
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
  );
}
