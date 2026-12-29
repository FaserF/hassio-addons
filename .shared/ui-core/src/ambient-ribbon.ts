/**
 * Ambient Shader Ribbon Engine (YDS 2.1).
 * Lightweight Canvas2D/WebGL2-ready ambient ribbon renderer with palette crossfade
 * interpolation (0.0 -> 1.0) and adaptive resolution scaling.
 */

export interface RibbonOptions {
  fromColors: [string, string, string];
  toColors?: [string, string, string];
  crossfadeProgress?: number;
  resolutionScale?: number;
  speed?: number;
  paused?: boolean;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 6) {
    return [
      Number.parseInt(clean.slice(0, 2), 16) || 0,
      Number.parseInt(clean.slice(2, 4), 16) || 0,
      Number.parseInt(clean.slice(4, 6), 16) || 0,
    ];
  }
  return [59, 130, 246];
}

export function interpolateColor(a: string, b: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  if (!b.startsWith("#") || !a.startsWith("#")) return clamped < 0.5 ? a : b;
  const ca = parseHex(a);
  const cb = parseHex(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * clamped);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * clamped);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function blendPalette(
  fromColors: [string, string, string],
  toColors: [string, string, string] | undefined,
  crossfadeProgress: number,
): [string, string, string] {
  if (!toColors || crossfadeProgress <= 0) return fromColors;
  if (crossfadeProgress >= 1) return toColors;
  return [
    interpolateColor(fromColors[0], toColors[0], crossfadeProgress),
    interpolateColor(fromColors[1], toColors[1], crossfadeProgress),
    interpolateColor(fromColors[2], toColors[2], crossfadeProgress),
  ];
}

export class AmbientRibbonEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private phase = 0;
  private opts: Required<RibbonOptions>;

  constructor(canvas: HTMLCanvasElement, options: RibbonOptions) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.opts = {
      fromColors: options.fromColors,
      toColors: options.toColors ?? options.fromColors,
      crossfadeProgress: options.crossfadeProgress ?? 0,
      resolutionScale: options.resolutionScale ?? 0.35,
      speed: options.speed ?? 0.008,
      paused: options.paused ?? false,
    };
    this.resize();
  }

  update(options: Partial<RibbonOptions>): void {
    Object.assign(this.opts, options);
    if (options.resolutionScale !== undefined) this.resize();
    if (this.opts.paused) this.renderFrame();
  }

  resize(): void {
    const scale = Math.max(0.15, Math.min(1, this.opts.resolutionScale));
    const w = Math.max(64, Math.floor((this.canvas.clientWidth || 640) * scale));
    const h = Math.max(64, Math.floor((this.canvas.clientHeight || 360) * scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  renderFrame(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width: w, height: h } = this.canvas;
    const [c0, c1, c2] = blendPalette(
      this.opts.fromColors,
      this.opts.toColors,
      this.opts.crossfadeProgress,
    );
    ctx.clearRect(0, 0, w, h);
    const drawBlob = (x: number, y: number, radius: number, color: string, alpha: number) => {
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };
    drawBlob(w * (0.28 + Math.sin(this.phase) * 0.14), h * (0.3 + Math.cos(this.phase * 0.8) * 0.14), Math.max(w, h) * 0.65, c0, 0.34);
    drawBlob(w * (0.72 + Math.cos(this.phase * 0.9) * 0.12), h * (0.45 + Math.sin(this.phase * 0.7) * 0.15), Math.max(w, h) * 0.6, c1, 0.28);
    drawBlob(w * (0.5 + Math.sin(this.phase * 0.5) * 0.18), h * (0.8 + Math.cos(this.phase * 0.6) * 0.1), Math.max(w, h) * 0.55, c2, 0.24);
    ctx.globalAlpha = 1;
  }

  start(): void {
    if (this.rafId !== null || this.opts.paused) {
      this.renderFrame();
      return;
    }
    const tick = () => {
      this.phase += this.opts.speed;
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
