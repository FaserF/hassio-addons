import { useState } from "react";
import { KeyRound, MessageCircle } from "lucide-react";
import { GlassCard } from "@faserf/addon-ui";
import { apiFetch, getBasePath } from "../lib/api";

export function LoginView() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const requestOtp = async () => {
    setBusy(true);
    setError("");
    try {
      await apiFetch("api/auth/request-otp", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      setStep("otp");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send code");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    setBusy(true);
    setError("");
    try {
      await apiFetch("api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      });
      window.location.href = getBasePath(); // @allow-window-location
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid code");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--faserf-surface-1)] p-4">
      <GlassCard className="w-full max-w-sm p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--faserf-accent-soft)] text-[var(--faserf-accent-strong)]">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold">WhatsApp Gateway</h1>
            <p className="text-xs text-[var(--secondary-text-color)]">Sign in with phone number (2FA)</p>
          </div>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-400">{error}</div>
        )}

        {step === "phone" ? (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void requestOtp();
            }}
          >
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="4917612345678"
              className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] w-full rounded-xl bg-[var(--faserf-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--faserf-on-accent)] disabled:opacity-60"
            >
              Send Code via WhatsApp
            </button>
          </form>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void verifyOtp();
            }}
          >
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              className="w-full rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3)] px-3 py-2 text-sm tracking-widest focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] w-full rounded-xl bg-[var(--faserf-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--faserf-on-accent)] disabled:opacity-60"
            >
              Sign In
            </button>
          </form>
        )}

        <div className="mt-4 border-t border-[var(--faserf-glass-border)] pt-3 text-center">
          <a
            href={`${getBasePath()}api/auth/oidc/login`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--faserf-accent-strong)] hover:underline"
          >
            <KeyRound className="h-3.5 w-3.5" />
            SSO via OIDC
          </a>
        </div>
      </GlassCard>
    </div>
  );
}
