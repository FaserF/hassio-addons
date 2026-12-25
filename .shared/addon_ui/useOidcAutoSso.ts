import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface UseOidcAutoSsoOptions {
  /** Unique key per app used for sessionStorage guard (e.g. "aegisbot", "jarvis-hub"). */
  appKey: string;
  /** Whether the target Auto-SSO provider is configured and enabled on the backend. */
  enabled: boolean;
  /** Whether backend/app config enables automatic SSO redirection. */
  autoSsoEnabled: boolean;
  /** Callback invoked once per session to begin the OIDC redirect flow. */
  onTriggerAutoSso: () => void;
  /** Delay (ms) before redirecting so the splash renders and can be cancelled. Default: 180. */
  redirectDelayMs?: number;
  /** Additional guard to block Auto-SSO (e.g. Telegram Mini-App splash active, already authenticated). */
  suppressed?: boolean;
}

export interface UseOidcAutoSsoResult {
  /** True while the Auto-SSO splash should be displayed before redirecting. */
  autoSsoPending: boolean;
  /** True when the user opened the URL with ?breakglass=1 or ?local=1. */
  breakglassActive: boolean;
  /** True when URL query params explicitly skip Auto-SSO (?logout=1, ?choose=1, oidc_code, oidc_error, etc.). */
  skipReasonPresent: boolean;
  /** Cancel a pending Auto-SSO redirect and show the provider chooser. */
  cancelAutoSso: () => void;
  /** Clear the per-session guard so Auto-SSO can run again on the next visit. */
  resetAutoSsoGuard: () => void;
}

const SKIP_PARAMS = ["logout", "choose", "breakglass", "local"] as const;
const CALLBACK_PARAMS = ["oidc_code", "oidc_error", "code", "error"] as const;

function readSearchParams(): URLSearchParams {
  if (typeof window === "undefined") return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

/**
 * Shared Auto-SSO state machine with per-session loop protection and explicit break-glass detection.
 * Skips automatic redirect when ?logout=1, ?choose=1, ?breakglass=1, ?local=1, or OIDC callback params exist.
 */
export function useOidcAutoSso({
  appKey,
  enabled,
  autoSsoEnabled,
  onTriggerAutoSso,
  redirectDelayMs = 180,
  suppressed = false,
}: UseOidcAutoSsoOptions): UseOidcAutoSsoResult {
  const storageKey = `faserf_auto_sso_attempted_${appKey}`;
  const timerRef = useRef<number | null>(null);
  const triggerRef = useRef(onTriggerAutoSso);
  triggerRef.current = onTriggerAutoSso;

  const { breakglassActive, skipReasonPresent } = useMemo(() => {
    const params = readSearchParams();
    const breakglass = params.get("breakglass") === "1" || params.get("local") === "1";
    const hasSkip =
      SKIP_PARAMS.some((k) => params.get(k) === "1") ||
      CALLBACK_PARAMS.some((k) => params.has(k));
    return { breakglassActive: breakglass, skipReasonPresent: hasSkip };
  }, []);

  const [cancelled, setCancelled] = useState(false);
  const [triggered, setTriggered] = useState(false);

  const alreadyAttempted = useMemo(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  }, [storageKey]);

  const shouldAutoSso =
    enabled &&
    autoSsoEnabled &&
    !suppressed &&
    !skipReasonPresent &&
    !cancelled &&
    !alreadyAttempted;

  useEffect(() => {
    if (!shouldAutoSso || triggered) return;
    setTriggered(true);
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // sessionStorage may be blocked in strict privacy contexts
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      triggerRef.current();
    }, redirectDelayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [shouldAutoSso, triggered, storageKey, redirectDelayMs]);

  const cancelAutoSso = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
    setCancelled(true);
  }, [storageKey]);

  const resetAutoSsoGuard = useCallback(() => {
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setCancelled(false);
    setTriggered(false);
  }, [storageKey]);

  return {
    autoSsoPending: shouldAutoSso && !cancelled,
    breakglassActive,
    skipReasonPresent,
    cancelAutoSso,
    resetAutoSsoGuard,
  };
}
