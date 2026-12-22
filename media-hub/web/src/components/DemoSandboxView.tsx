import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import { applyEqPreset, buildDefaultAudioLabConfig, type AudioLabConfig } from "../audio/audioLabEngine";
import { computeBassSwap } from "../audio/smartDjAnalyzer";
import { startDemoDualStemSynth, type DemoSynthHandle } from "../lib/demoAudioSynth";
import { DEMO_TRACKS } from "../lib/demoBackend";
import { EqualizerBars } from "../shared/addon_ui/EqualizerBars";
import { FloatingDock } from "../shared/addon_ui/FloatingDock";
import { MeshBackdrop } from "../shared/addon_ui/MeshBackdrop";
import { SecretTokenField } from "../shared/addon_ui/SecretTokenField";
import { AudioLabPanel, SignalPathBadge } from "./AudioLabPanel";
import { KaraokeLyricsView } from "./KaraokeLyricsView";
import { ShowcaseViewportSwitcher } from "./ShowcaseViewportSwitcher";

export function DemoSandboxView() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [posMs, setPosMs] = useState(0);
  const [crossfade, setCrossfade] = useState(0);
  const [theme, setTheme] = useState<"dark" | "oled" | "light">("dark");
  const [audioLab, setAudioLab] = useState<AudioLabConfig>(() => buildDefaultAudioLabConfig());
  const synthRef = useRef<DemoSynthHandle | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const track = DEMO_TRACKS[trackIdx] ?? DEMO_TRACKS[0]!;
  const nextTrack = DEMO_TRACKS[(trackIdx + 1) % DEMO_TRACKS.length]!;
  const bassSwap = computeBassSwap(crossfade);

  useEffect(() => {
    document.documentElement.setAttribute("data-faserf-theme", theme === "oled" ? "dark" : theme);
    if (theme === "oled") document.documentElement.setAttribute("data-faserf-oled", "");
    else document.documentElement.removeAttribute("data-faserf-oled");
  }, [theme]);

  useEffect(() => {
    if (!playing) {
      synthRef.current?.stop();
      synthRef.current = null;
      setAnalyser(null);
      return;
    }
    const handle = startDemoDualStemSynth({ bpm: track.bpm, baseFreqHz: track.baseFreqHz });
    synthRef.current = handle;
    setAnalyser(handle?.analyser ?? null);
    const id = window.setInterval(() => setPosMs((p) => (p + 200) % 9000), 200);
    return () => {
      window.clearInterval(id);
      handle?.stop();
      synthRef.current = null;
      setAnalyser(null);
    };
  }, [playing, track.bpm, track.baseFreqHz]);

  useEffect(() => {
    synthRef.current?.setBassGainDb(bassSwap.outgoingLowGainDb);
  }, [bassSwap.outgoingLowGainDb]);

  return (
    <div className="relative min-h-dvh p-4 text-[var(--faserf-text)] sm:p-6">
      <MeshBackdrop
        colors={track.palette}
        toColors={nextTrack.palette}
        crossfadeProgress={crossfade}
        oled={theme === "oled"}
      />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-5">
        <header className="faserf-glass-refractive flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-3">
            <EqualizerBars playing={playing} analyser={analyser} barCount={5} size="md" />
            <div>
              <h1 className="text-base font-bold">Revera Media Hub · Interactive Sandbox (?demo=1)</h1>
              <p className="text-xs text-[var(--faserf-text-muted)]">
                Procedural WebAudio Dual-Stem · YDS 2.1 · Zero external assets
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {(["dark", "oled", "light"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                  theme === t
                    ? "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent)]"
                    : "border border-[var(--faserf-border)] text-[var(--faserf-text-muted)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </header>

        <ShowcaseViewportSwitcher>
          <div className="grid gap-4 p-4 lg:grid-cols-2">
            <section className="faserf-glass-refractive flex flex-col gap-4 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-lg font-bold">{track.title}</div>
                  <div className="text-xs text-[var(--faserf-text-muted)]">
                    {track.artist} · {track.album} · <span className="faserf-tabular">{track.bpm} BPM</span>
                  </div>
                </div>
                <SignalPathBadge report={track.signalPath} />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--faserf-accent)] px-4 py-2 text-xs font-semibold text-[var(--faserf-on-accent)]"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {playing ? "Pause Demo Synth" : "Play Demo Synth"}
                </button>
                <button
                  type="button"
                  onClick={() => setTrackIdx((i) => (i + 1) % DEMO_TRACKS.length)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--faserf-border)] px-3 py-2 text-xs font-semibold"
                >
                  <SkipForward className="h-4 w-4" />
                  Switch Deck
                </button>
              </div>

              <label className="flex flex-col gap-1 text-xs text-[var(--faserf-text-muted)]">
                <span className="faserf-tabular">
                  Dual-Deck Bass-Swap Crossfade: {Math.round(crossfade * 100)}% (Out Low: {bassSwap.outgoingLowGainDb} dB · HPF: {bassSwap.outgoingHighPassHz} Hz)
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={crossfade}
                  onChange={(e) => setCrossfade(Number(e.target.value))}
                  className="accent-[var(--faserf-accent)]"
                />
              </label>

              <SecretTokenField
                label="Spoiler Particle Veil (Tap to Reveal Token)"
                value="mh_demo_token_9f8a7b6c5d4e3f2a1b"
                masked
                spoilerVeil
              />
            </section>

            <section className="faserf-glass-refractive flex flex-col gap-3 rounded-2xl p-4">
              <div className="text-sm font-semibold">3-Tier Live Karaoke Lyrics</div>
              <KaraokeLyricsView
                lines={track.lyrics}
                positionMs={posMs}
                onSeekMs={(ms) => setPosMs(ms)}
              />
            </section>

            <div className="lg:col-span-2">
              <AudioLabPanel
                config={audioLab}
                onChange={setAudioLab}
                onApplyPreset={(preset) => setAudioLab({ ...audioLab, eqBands: applyEqPreset(preset) })}
              />
            </div>

            <div className="lg:col-span-2">
              <FloatingDock
                embedded
                autoHide={false}
                tabs={[
                  { id: "home", label: "Home", icon: <Play className="h-4 w-4" /> },
                  { id: "dsp", label: "Audio Lab", icon: <EqualizerBars playing={playing} size="xs" /> },
                  { id: "next", label: "Next", icon: <SkipForward className="h-4 w-4" /> },
                ]}
                activeTab="home"
                onSelect={() => setTrackIdx((i) => (i + 1) % DEMO_TRACKS.length)}
              />
            </div>
          </div>
        </ShowcaseViewportSwitcher>
      </div>
    </div>
  );
}
