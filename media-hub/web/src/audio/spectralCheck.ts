/**
 * Live Signal Path & Spectral Lossless Check (Yuma RC.4 / Spotishit parity).
 * Inspects FFT frequency bins to detect 16kHz upsampled/lossy shelves vs 22kHz+ lossless.
 */

export type SpectralVerdict = "lossless_verified" | "high_res_verified" | "upsampled_lossy_warning" | "unknown";

export interface SignalPathReport {
  codec: string;
  sampleRateHz: number;
  bitDepth: number;
  bitrateKbps: number;
  spectralCutoffHz: number;
  verdict: SpectralVerdict;
  label: string;
}

export function analyzeSpectralShelf(
  fftMagnitudesDb: Float32Array | number[],
  sampleRateHz: number,
  noiseFloorDb = -82,
): { cutoffHz: number; verdict: SpectralVerdict } {
  const bins = fftMagnitudesDb.length;
  if (bins === 0 || sampleRateHz <= 0) {
    return { cutoffHz: 0, verdict: "unknown" };
  }
  const nyquist = sampleRateHz / 2;
  const binHz = nyquist / bins;
  let highestActiveBin = 0;
  for (let i = bins - 1; i >= 0; i -= 1) {
    if ((fftMagnitudesDb[i] ?? -120) > noiseFloorDb) {
      highestActiveBin = i;
      break;
    }
  }
  const cutoffHz = Math.round(highestActiveBin * binHz);
  if (cutoffHz >= 21_500) {
    return { cutoffHz, verdict: nyquist > 24_000 ? "high_res_verified" : "lossless_verified" };
  }
  if (cutoffHz > 0 && cutoffHz <= 17_200) {
    return { cutoffHz, verdict: "upsampled_lossy_warning" };
  }
  return { cutoffHz, verdict: "unknown" };
}

export function buildSignalPathReport(input: {
  codec: string;
  sampleRateHz: number;
  bitDepth?: number;
  bitrateKbps?: number;
  fftMagnitudesDb?: Float32Array | number[];
}): SignalPathReport {
  const { cutoffHz, verdict } = input.fftMagnitudesDb
    ? analyzeSpectralShelf(input.fftMagnitudesDb, input.sampleRateHz)
    : { cutoffHz: 0, verdict: "unknown" as SpectralVerdict };

  const label =
    verdict === "high_res_verified"
      ? `Hi-Res Verified (${(cutoffHz / 1000).toFixed(1)}kHz)`
      : verdict === "lossless_verified"
        ? `22kHz+ Lossless Verified`
        : verdict === "upsampled_lossy_warning"
          ? `16kHz Shelf — Lossy/Upsampled Warning`
          : `${input.codec.toUpperCase()} · ${Math.round(input.sampleRateHz / 1000)}kHz`;

  return {
    codec: input.codec,
    sampleRateHz: input.sampleRateHz,
    bitDepth: input.bitDepth ?? 16,
    bitrateKbps: input.bitrateKbps ?? 0,
    spectralCutoffHz: cutoffHz,
    verdict,
    label,
  };
}
