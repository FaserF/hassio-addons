// SPDX-License-Identifier: MIT
import { useState } from "react";

/** Detects strictly Android devices (never matches iPhone/iPad generic "Mobile" UAs). */
export function isAndroidUserAgent(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  return /android/i.test(ua);
}

export interface SmartAndroidJoinBannerProps {
  nativeAppDeepLink: string;
  latestAndroidApkUrl: string;
  userAgent?: string;
  onContinueInWeb?: () => void;
}

/** Smart join prompt shown on Android phones scanning a Jackbox TV QR code. */
export function SmartAndroidJoinBanner({
  nativeAppDeepLink,
  latestAndroidApkUrl,
  userAgent,
  onContinueInWeb,
}: SmartAndroidJoinBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || !isAndroidUserAgent(userAgent)) return null;

  return (
    <div
      data-smart-android-banner="true"
      className="flex flex-col gap-2.5 rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-3.5 text-xs text-[var(--faserf-text)]"
    >
      <div className="font-semibold">Play natively on Android or continue right here</div>
      <div className="flex flex-wrap gap-2">
        <a
          href={nativeAppDeepLink}
          className="rounded-xl bg-[var(--faserf-accent,#7c3aed)] px-3 py-1.5 font-semibold text-white no-underline hover:opacity-90"
        >
          Open in App
        </a>
        <a
          href={latestAndroidApkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-3 py-1.5 font-medium text-[var(--faserf-text)] no-underline"
        >
          Download Latest APK
        </a>
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            onContinueInWeb?.();
          }}
          className="rounded-xl px-2.5 py-1.5 text-[var(--faserf-text-muted)] hover:text-[var(--faserf-text)]"
        >
          Continue in Browser
        </button>
      </div>
    </div>
  );
}
