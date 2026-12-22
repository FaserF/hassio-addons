/**
 * Static ?demo=1 Mock-Backend adapter for GitHub Pages / Cloudflare Pages showcase embedding.
 */

import type { KaraokeLine } from "../components/KaraokeLyricsView";
import type { SignalPathReport } from "../audio/spectralCheck";

export interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  trackNumber: number;
  bpm: number;
  durationSec: number;
  baseFreqHz: number;
  palette: [string, string, string];
  lyrics: KaraokeLine[];
  signalPath: SignalPathReport;
}

export function isDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("demo") === "1";
}

export const DEMO_TRACKS: readonly DemoTrack[] = [
  {
    id: "demo-neon-pulse",
    title: "Refractive Glass (Demo Stem A)",
    artist: "Media Hub Synth Engine",
    album: "YDS 2.1 Showcase",
    trackNumber: 1,
    bpm: 118,
    durationSec: 184,
    baseFreqHz: 55,
    palette: ["#3b82f6", "#8b5cf6", "#06b6d4"],
    signalPath: {
      codec: "flac",
      sampleRateHz: 48000,
      bitDepth: 24,
      bitrateKbps: 1620,
      spectralCutoffHz: 23400,
      verdict: "lossless_verified",
      label: "22kHz+ Lossless Verified",
    },
    lyrics: [
      {
        start_ms: 0,
        end_ms: 4000,
        original: "Glass light drifting across the room",
        romanization: "Procedural WebAudio Stem A",
        translation: "Synthesized live in your browser",
      },
      {
        start_ms: 4000,
        end_ms: 8500,
        original: "Zero bytes lost in the bass swap groove",
        romanization: "180Hz Crossover Active",
        translation: "Dual-Deck Smart DJ transition ready",
      },
    ],
  },
  {
    id: "demo-oled-midnight",
    title: "OLED Midnight (Demo Stem B)",
    artist: "Media Hub Synth Engine",
    album: "YDS 2.1 Showcase",
    trackNumber: 2,
    bpm: 120,
    durationSec: 212,
    baseFreqHz: 65.4,
    palette: ["#10b981", "#0ea5e9", "#6366f1"],
    signalPath: {
      codec: "flac",
      sampleRateHz: 96000,
      bitDepth: 24,
      bitrateKbps: 2840,
      spectralCutoffHz: 44100,
      verdict: "high_res_verified",
      label: "Hi-Res Verified (44.1kHz)",
    },
    lyrics: [
      {
        start_ms: 0,
        end_ms: 4200,
        original: "Pitch-black pixels save the night",
        romanization: "True #000000 OLED Theme",
        translation: "Album-aware gapless mode enabled",
      },
    ],
  },
];
