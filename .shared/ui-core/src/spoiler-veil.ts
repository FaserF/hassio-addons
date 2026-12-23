/**
 * Spoiler Particle Veil Engine (YDS 2.1).
 * Drifting particle canvas overlay for masking secrets, tokens, and pairing codes
 * with tap-to-disperse ripple physics and auto-re-veil after idle or blur.
 */

export interface SpoilerVeilOptions {
  particleCount?: number;
  autoReveilMs?: number;
  color?: string;
  onStateChange?: (veiled: boolean) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export class SpoilerVeilEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private veiled = true;
  private rippleAlpha = 0;
  private readonly autoReveilMs: number;
  private readonly color: string;
  private readonly onStateChange?: (veiled: boolean) => void;
  private readonly handleWindowBlur: () => void;

  constructor(canvas: HTMLCanvasElement, options: SpoilerVeilOptions = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.autoReveilMs = options.autoReveilMs ?? 15_000;
    this.color = options.color ?? "rgba(180, 198, 224, 0.78)";
    this.onStateChange = options.onStateChange;
    const count = options.particleCount ?? 72;
    const w = Math.max(120, canvas.clientWidth || 240);
    const h = Math.max(28, canvas.clientHeight || 36);
    canvas.width = w;
    canvas.height = h;
    this.particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.35,
      r: 0.9 + Math.random() * 1.4,
      alpha: 0.35 + Math.random() * 0.55,
    }));
    this.handleWindowBlur = () => this.veil();
    if (typeof window !== "undefined") {
      window.addEventListener("blur", this.handleWindowBlur);
    }
  }

  isVeiled(): boolean {
    return this.veiled;
  }

  reveal(): void {
    if (!this.veiled) return;
    this.veiled = false;
    this.rippleAlpha = 1;
    this.onStateChange?.(false);
    this.scheduleReveil();
  }

  veil(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (this.veiled) return;
    this.veiled = true;
    this.rippleAlpha = 0;
    this.onStateChange?.(true);
  }

  private scheduleReveil(): void {
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    if (this.autoReveilMs > 0) {
      this.idleTimer = setTimeout(() => this.veil(), this.autoReveilMs);
    }
  }

  start(): void {
    if (this.rafId !== null || !this.ctx) return;
    const render = () => {
      const ctx = this.ctx;
      if (!ctx) return;
      const { width: w, height: h } = this.canvas;
      ctx.clearRect(0, 0, w, h);
      if (this.veiled || this.rippleAlpha > 0.02) {
        if (!this.veiled) this.rippleAlpha *= 0.86;
        const opacityScale = this.veiled ? 1 : this.rippleAlpha;
        ctx.fillStyle = this.color;
        for (const p of this.particles) {
          p.x += p.vx * (this.veiled ? 1 : 3.2);
          p.y += p.vy * (this.veiled ? 1 : 2.6);
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
          ctx.globalAlpha = p.alpha * opacityScale;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      this.rafId = requestAnimationFrame(render);
    };
    this.rafId = requestAnimationFrame(render);
  }

  destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = null;
    if (typeof window !== "undefined") {
      window.removeEventListener("blur", this.handleWindowBlur);
    }
  }
}
