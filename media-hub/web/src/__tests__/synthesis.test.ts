import { describe, expect, it } from "vitest";
import {
  applyEqPreset,
  buildDefaultAudioLabConfig,
  computeLoudnessGain,
  parseAutoEqProfile,
} from "../audio/audioLabEngine";
import { DualDeckStateMachine, shouldUseGapless } from "../audio/deckStateMachine";
import { computeBassSwap, detectEnergyCliffCueOut, estimateBpmFromOnsets } from "../audio/smartDjAnalyzer";
import { analyzeSpectralShelf, buildSignalPathReport } from "../audio/spectralCheck";
import { DEMO_TRACKS } from "../lib/demoBackend";
import { buildClaimGuestPayload, clearGuestData, recordGuestHistory, toggleGuestLike } from "../lib/guestStore";
import { computeDriftCorrection, estimateClockOffsetMs } from "../lib/togetherSync";

describe("DualDeckStateMachine & Smart DJ", () => {
  it("supports atomic swap, album-aware gapless, and stall guard recovery", () => {
    const sm = new DualDeckStateMachine();
    const t1 = { id: "1", title: "Track 1", artist: "A", album: "LP", trackNumber: 1, durationSec: 180 };
    const t2 = { id: "2", title: "Track 2", artist: "A", album: "LP", trackNumber: 2, durationSec: 200 };
    sm.loadActive(t1);
    sm.queueLookahead(t2);
    expect(shouldUseGapless("album_gapless_aware", t1, t2)).toBe(true);
    const tx = sm.beginTransition("album_gapless_aware", 8);
    expect(tx.gapless).toBe(true);
    expect(tx.effectiveCrossfadeSec).toBe(0);
    expect(sm.completeSwap()).toBe("B");
    expect(sm.getActiveDeck().track?.id).toBe("2");

    sm.queueLookahead(t1);
    const recovery = sm.triggerStallGuard();
    expect(recovery.recovered).toBe(true);
    expect(recovery.fallbackAction).toBe("hard_cut");
  });

  it("computes complementary <180Hz Bass-Swap within 0.45-0.55 window", () => {
    const before = computeBassSwap(0.2);
    const mid = computeBassSwap(0.5);
    const after = computeBassSwap(0.8);
    expect(before.swapped).toBe(false);
    expect(before.outgoingLowGainDb).toBe(0);
    expect(mid.outgoingHighPassHz).toBeGreaterThan(20);
    expect(after.swapped).toBe(true);
    expect(after.outgoingLowGainDb).toBe(-18);
    expect(after.incomingLowGainDb).toBe(0);
  });

  it("detects trailing energy cliff and estimates BPM", () => {
    const samples = new Float32Array(44100 * 4);
    for (let i = 0; i < 44100 * 2; i += 1) samples[i] = 0.8;
    const cueOut = detectEnergyCliffCueOut(samples, 44100, 0.5);
    expect(cueOut).toBeCloseTo(2.0, 1);
    const bpm = estimateBpmFromOnsets([0, 0.5, 1.0, 1.5, 2.0]);
    expect(bpm).toBe(120);
  });
});

describe("Audio Lab DSP & Spectral Check", () => {
  it("parses AutoEQ profiles and computes EBU R128 loudness gain", () => {
    const cfg = buildDefaultAudioLabConfig();
    expect(cfg.eqBands).toHaveLength(10);
    expect(applyEqPreset("bass_boost")[0]?.gainDb).toBeGreaterThan(0);
    const parsed = parseAutoEqProfile("Filter 1: ON PK Fc 100 Hz Gain 3.5 dB Q 1.2");
    expect(parsed).toEqual([{ frequencyHz: 100, gainDb: 3.5, q: 1.2 }]);
    expect(computeLoudnessGain(-20, -14)).toBeGreaterThan(1.5);
  });

  it("distinguishes 22kHz+ lossless from 16kHz upsampled/lossy shelves", () => {
    const losslessBins = new Array(256).fill(-60);
    expect(analyzeSpectralShelf(losslessBins, 48000).verdict).toBe("lossless_verified");
    const lossyBins = new Array(256).fill(-100);
    for (let i = 0; i < 160; i += 1) lossyBins[i] = -50;
    const report = buildSignalPathReport({ codec: "flac", sampleRateHz: 48000, fftMagnitudesDb: lossyBins });
    expect(report.verdict).toBe("upsampled_lossy_warning");
  });
});

describe("Together Sync, Guest Store & Demo Sandbox", () => {
  it("estimates clock offset and applies smooth playbackRate drift correction", () => {
    const sync = estimateClockOffsetMs({ clientSendMs: 1000, serverTsMs: 1050, clientRecvMs: 1020 });
    expect(sync.rttMs).toBe(20);
    expect(sync.offsetMs).toBe(40);
    expect(computeDriftCorrection(10).playbackRate).toBe(1.0);
    expect(computeDriftCorrection(120).shouldHardSeek).toBe(false);
    expect(computeDriftCorrection(120).playbackRate).toBeGreaterThan(1.0);
    expect(computeDriftCorrection(500).shouldHardSeek).toBe(true);
  });

  it("persists guest likes/history for claim-guest merge and provides demo stems", () => {
    clearGuestData();
    toggleGuestLike({ id: "g1", title: "Demo", artist: "Artist", addedAt: Date.now() });
    recordGuestHistory({ id: "g1", title: "Demo", artist: "Artist", addedAt: Date.now() });
    const claim = buildClaimGuestPayload();
    expect(claim.likedTracks).toHaveLength(1);
    expect(claim.history).toHaveLength(1);
    expect(DEMO_TRACKS.length).toBeGreaterThanOrEqual(2);
  });
});
