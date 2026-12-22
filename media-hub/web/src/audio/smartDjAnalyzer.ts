/**
 * Smart DJ energy-cliff scanner, BPM estimator, and <180Hz Bass-Swap crossover.
 */

export const BASS_SWAP_CROSSOVER_HZ = 180;
export const BASS_SWAP_WINDOW_START = 0.45;
export const BASS_SWAP_WINDOW_END = 0.55;

export interface BassSwapState {
  outgoingLowGainDb: number;
  incomingLowGainDb: number;
  outgoingHighPassHz: number;
  swapped: boolean;
}

/**
 * Compute complementary low-shelf/high-pass Bass-Swap gains within the 0.45–0.55 progress window.
 */
export function computeBassSwap(progress: number): BassSwapState {
  const p = Math.max(0, Math.min(1, progress));
  if (p < BASS_SWAP_WINDOW_START) {
    return { outgoingLowGainDb: 0, incomingLowGainDb: -18, outgoingHighPassHz: 20, swapped: false };
  }
  if (p > BASS_SWAP_WINDOW_END) {
    return { outgoingLowGainDb: -18, incomingLowGainDb: 0, outgoingHighPassHz: BASS_SWAP_CROSSOVER_HZ, swapped: true };
  }
  const t = (p - BASS_SWAP_WINDOW_START) / (BASS_SWAP_WINDOW_END - BASS_SWAP_WINDOW_START);
  return {
    outgoingLowGainDb: Number((-18 * t).toFixed(2)),
    incomingLowGainDb: Number((-18 * (1 - t)).toFixed(2)),
    outgoingHighPassHz: Math.round(20 + (BASS_SWAP_CROSSOVER_HZ - 20) * t),
    swapped: t >= 0.5,
  };
}

/**
 * Estimate RMS energy envelope in windows and locate the trailing energy cliff for cue-out.
 */
export function detectEnergyCliffCueOut(samples: Float32Array, sampleRate: number, windowSec = 0.5): number {
  if (samples.length === 0 || sampleRate <= 0) return 0;
  const winSize = Math.max(1, Math.floor(sampleRate * windowSec));
  const totalWindows = Math.floor(samples.length / winSize);
  if (totalWindows < 2) return samples.length / sampleRate;
  let peakRms = 0;
  const rmsValues: number[] = [];
  for (let w = 0; w < totalWindows; w += 1) {
    let sum = 0;
    const start = w * winSize;
    for (let i = start; i < start + winSize; i += 1) {
      const s = samples[i] ?? 0;
      sum += s * s;
    }
    const rms = Math.sqrt(sum / winSize);
    rmsValues.push(rms);
    if (rms > peakRms) peakRms = rms;
  }
  const threshold = peakRms * 0.22;
  for (let w = totalWindows - 1; w >= 0; w -= 1) {
    if ((rmsValues[w] ?? 0) >= threshold) {
      return Number((((w + 1) * winSize) / sampleRate).toFixed(2));
    }
  }
  return Number((samples.length / sampleRate).toFixed(2));
}

/** Simple autocorrelation-free onset density BPM estimator constrained to [70, 180]. */
export function estimateBpmFromOnsets(onsetTimesSec: ReadonlyArray<number>): number | null {
  if (onsetTimesSec.length < 4) return null;
  const diffs: number[] = [];
  for (let i = 1; i < onsetTimesSec.length; i += 1) {
    const dt = (onsetTimesSec[i] ?? 0) - (onsetTimesSec[i - 1] ?? 0);
    if (dt >= 0.25 && dt <= 1.2) diffs.push(dt);
  }
  if (diffs.length === 0) return null;
  diffs.sort((a, b) => a - b);
  const median = diffs[Math.floor(diffs.length / 2)]!;
  let bpm = 60 / median;
  while (bpm < 70) bpm *= 2;
  while (bpm > 180) bpm /= 2;
  return Math.round(bpm);
}
