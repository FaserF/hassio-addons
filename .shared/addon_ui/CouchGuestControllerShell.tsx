// SPDX-License-Identifier: MIT
import type { ReactNode } from "react";

export type CouchControllerRole = "host_stage" | "vip_controller" | "player_seat" | "spectator";

export function triggerCouchHaptic(ms = 24): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(ms);
  }
}

export interface CouchGuestControllerShellProps {
  roomCode: string;
  seatName: string;
  emoji?: string;
  role: CouchControllerRole;
  connected: boolean;
  banner?: ReactNode;
  children: ReactNode;
}

const ROLE_LABELS: Record<CouchControllerRole, string> = {
  host_stage: "Host TV",
  vip_controller: "VIP Controller",
  player_seat: "Player Seat",
  spectator: "Spectator",
};

/** Focused mobile-first shell for zero-install smartphone Couch Controllers. */
export function CouchGuestControllerShell({
  roomCode,
  seatName,
  emoji = "🎮",
  role,
  connected,
  banner,
  children,
}: CouchGuestControllerShellProps) {
  return (
    <div
      data-couch-controller="true"
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-3 bg-[var(--faserf-bg,#090a12)] p-4 text-[var(--faserf-text,#f8fafc)]"
    >
      <header className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">{emoji}</span>
          <div>
            <div className="text-xs font-bold leading-tight">{seatName}</div>
            <div className="font-mono text-[10px] tracking-widest text-[var(--faserf-text-muted)]">
              ROOM {roomCode}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--faserf-surface-2)] px-2.5 py-0.5 text-[10px] font-semibold">
            {ROLE_LABELS[role]}
          </span>
          <span
            className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-emerald-400" : "bg-amber-400"}`}
            aria-label={connected ? "Connected" : "Reconnecting"}
          />
        </div>
      </header>
      {banner}
      <main className="flex flex-1 flex-col gap-3">{children}</main>
    </div>
  );
}
