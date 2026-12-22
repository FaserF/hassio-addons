/**
 * Procedurally synthesized WebAudio dual-stem demo tracks for ?demo=1 static sandbox.
 * Zero external assets, zero copyright risk, 100% offline/static ready.
 */

export interface DemoSynthHandle {
  stop: () => void;
  setBassGainDb: (db: number) => void;
  analyser: AnalyserNode;
}

export function startDemoDualStemSynth(options: {
  bpm?: number;
  baseFreqHz?: number;
  volume?: number;
} = {}): DemoSynthHandle | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.value = Math.max(0, Math.min(0.4, options.volume ?? 0.16));

  const bassFilter = ctx.createBiquadFilter();
  bassFilter.type = "lowshelf";
  bassFilter.frequency.value = 180;
  bassFilter.gain.value = 0;

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;

  // Sub-bass stem
  const bassOsc = ctx.createOscillator();
  bassOsc.type = "triangle";
  bassOsc.frequency.value = options.baseFreqHz ?? 55;

  // Harmonic pad stem
  const padOsc = ctx.createOscillator();
  padOsc.type = "sine";
  padOsc.frequency.value = (options.baseFreqHz ?? 55) * 4;

  const padGain = ctx.createGain();
  padGain.gain.value = 0.25;

  bassOsc.connect(bassFilter);
  bassFilter.connect(masterGain);
  padOsc.connect(padGain);
  padGain.connect(masterGain);
  masterGain.connect(analyser);
  analyser.connect(ctx.destination);

  bassOsc.start();
  padOsc.start();

  return {
    analyser,
    setBassGainDb: (db: number) => {
      bassFilter.gain.setTargetAtTime(Math.max(-24, Math.min(12, db)), ctx.currentTime, 0.05);
    },
    stop: () => {
      try {
        bassOsc.stop();
        padOsc.stop();
        void ctx.close();
      } catch {
        // AudioContext already closed
      }
    },
  };
}
