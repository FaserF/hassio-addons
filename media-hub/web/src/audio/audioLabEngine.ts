/**
 * Audio Lab DSP Engine definitions: 10-Band Parametric EQ, AutoEQ parser,
 * EBU R128 loudness targets, pitch/speed, crossfeed, A-B loop, and sleep timer.
 */

export const EQ_FREQUENCIES_HZ = [31.25, 62.5, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;

export type LoudnessTargetLufs = -18 | -14 | -11;

export interface EqBand {
  frequencyHz: number;
  gainDb: number;
  q: number;
}

export interface AudioLabConfig {
  eqBands: EqBand[];
  reverbMix: number; // 0..1
  crossfeed: number; // 0..1
  stereoWidth: number; // 0..2
  loudnessTargetLufs: LoudnessTargetLufs;
  pitchSemitones: number; // -12..12
  speedRate: number; // 0.5..2.0
  linkPitchSpeed: boolean;
  silenceTrimmerEnabled: boolean;
  abLoop: { startSec: number | null; endSec: number | null };
  sleepTimerMinutes: number | null;
}

export const EQ_PRESETS: Record<string, readonly number[]> = {
  flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  bass_boost: [5.5, 4.5, 3, 1.5, 0, 0, 0, 0.5, 1, 1.5],
  vocal_clarity: [-1.5, -1, 0, 1.5, 3, 3.5, 2.5, 1, 0, -0.5],
  studio_reference: [0.5, 0, 0, 0, -0.5, 0, 0.5, 1, 0.5, 0.5],
  electronic: [4.5, 4, 1.5, 0, -1, 0.5, 2, 3, 3.5, 4],
  late_night: [2, 1.5, 0.5, 0, 0.5, 1, 0.5, -1, -2, -2.5],
};

export function buildDefaultAudioLabConfig(): AudioLabConfig {
  return {
    eqBands: EQ_FREQUENCIES_HZ.map((freq) => ({ frequencyHz: freq, gainDb: 0, q: 1.4 })),
    reverbMix: 0,
    crossfeed: 0,
    stereoWidth: 1,
    loudnessTargetLufs: -14,
    pitchSemitones: 0,
    speedRate: 1,
    linkPitchSpeed: false,
    silenceTrimmerEnabled: false,
    abLoop: { startSec: null, endSec: null },
    sleepTimerMinutes: null,
  };
}

export function applyEqPreset(presetName: string): EqBand[] {
  const gains = EQ_PRESETS[presetName] ?? EQ_PRESETS.flat!;
  return EQ_FREQUENCIES_HZ.map((freq, idx) => ({
    frequencyHz: freq,
    gainDb: gains[idx] ?? 0,
    q: 1.4,
  }));
}

/** Parse AutoEQ ParametricEQ.txt format (`Filter N: ON PK Fc X Hz Gain Y dB Q Z`). */
export function parseAutoEqProfile(text: string): EqBand[] {
  const bands: EqBand[] = [];
  const lineRe = /Filter\s+\d+:\s+ON\s+\w+\s+Fc\s+([\d.]+)\s*Hz\s+Gain\s+([-\d.]+)\s*dB\s+Q\s+([\d.]+)/i;
  for (const rawLine of text.split(/\r?\n/)) {
    const match = rawLine.match(lineRe);
    if (!match) continue;
    bands.push({
      frequencyHz: Number(match[1]),
      gainDb: Math.max(-12, Math.min(12, Number(match[2]))),
      q: Math.max(0.2, Math.min(10, Number(match[3]))),
    });
  }
  return bands;
}

/** Compute soft-clipping gain multiplier to hit EBU R128 LUFS target. */
export function computeLoudnessGain(measuredLufs: number, targetLufs: LoudnessTargetLufs): number {
  const deltaDb = Math.max(-12, Math.min(12, targetLufs - measuredLufs));
  return Number((10 ** (deltaDb / 20)).toFixed(4));
}

export function clampPlaybackSpeed(rate: number): number {
  return Math.max(0.5, Math.min(2.0, Number.isFinite(rate) ? rate : 1));
}
