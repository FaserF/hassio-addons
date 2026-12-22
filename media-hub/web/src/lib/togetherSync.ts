/**
 * Together Mode RTT clock offset estimation and <25ms playbackRate drift correction.
 */

export interface ClockSyncSample {
  clientSendMs: number;
  serverTsMs: number;
  clientRecvMs: number;
}

export function estimateClockOffsetMs(sample: ClockSyncSample): { rttMs: number; offsetMs: number } {
  const rttMs = Math.max(0, sample.clientRecvMs - sample.clientSendMs);
  const midpoint = sample.clientSendMs + rttMs / 2;
  const offsetMs = sample.serverTsMs - midpoint;
  return { rttMs: Math.round(rttMs), offsetMs: Math.round(offsetMs) };
}

/**
 * Compute smooth playbackRate correction within [0.99, 1.01] to eliminate <25ms drift
 * without jarring seeks. Requests hard seek only if drift exceeds hardSeekThresholdMs.
 */
export function computeDriftCorrection(driftMs: number, hardSeekThresholdMs = 350): {
  playbackRate: number;
  shouldHardSeek: boolean;
} {
  const abs = Math.abs(driftMs);
  if (abs <= 25) {
    return { playbackRate: 1.0, shouldHardSeek: false };
  }
  if (abs > hardSeekThresholdMs) {
    return { playbackRate: 1.0, shouldHardSeek: true };
  }
  const adjustment = Math.max(-0.01, Math.min(0.01, (driftMs / hardSeekThresholdMs) * 0.01));
  return { playbackRate: Number((1.0 + adjustment).toFixed(4)), shouldHardSeek: false };
}
