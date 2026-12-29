/**
 * Shared Media Hub REST + Playback WebSocket connector (@faserf/ui-core).
 * Provides typed state reduction, exponential reconnect backoff with jitter,
 * and request_id command acknowledgements with timeout.
 */

export interface PlaybackTrack {
  id?: string;
  uri?: string;
  title?: string;
  artist?: string;
  album?: string;
  artwork_url?: string;
  duration_ms?: number;
  source?: string;
}

export interface PlaybackDevice {
  device_id: string;
  device_name: string;
  is_playing?: boolean;
  position_ms?: number;
  last_seen_ms?: number;
}

export interface PlaybackStateSnapshot {
  is_playing: boolean;
  position_ms: number;
  duration_ms: number;
  volume: number;
  shuffle: boolean;
  repeat: "off" | "one" | "all" | string;
  track: PlaybackTrack | null;
  user_queue: PlaybackTrack[];
  active_cast_target: string | null;
  active_device_id?: string | null;
  devices?: PlaybackDevice[];
  rev: number;
}

export interface PlaybackCommand {
  action: "play" | "pause" | "next" | "previous" | "seek" | "volume" | "shuffle" | "repeat" | "queue_add" | "queue_remove" | string;
  uri?: string;
  position_ms?: number;
  volume?: number;
  shuffle?: boolean;
  repeat?: string;
  device_id?: string;
}

export interface PlaybackAck {
  type: "ack";
  request_id: string;
  ok: boolean;
  error?: string;
}

export type ConnectionPhase = "idle" | "connecting" | "connected" | "reconnecting" | "closed";

export type PlaybackWsMessage =
  | { type: "snapshot"; state: Partial<PlaybackStateSnapshot>; rev?: number }
  | { type: "state"; state: Partial<PlaybackStateSnapshot>; rev?: number }
  | { type: "ping" }
  | PlaybackAck;

export const INITIAL_PLAYBACK_STATE: PlaybackStateSnapshot = {
  is_playing: false,
  position_ms: 0,
  duration_ms: 0,
  volume: 1,
  shuffle: false,
  repeat: "off",
  track: null,
  user_queue: [],
  active_cast_target: null,
  active_device_id: null,
  devices: [],
  rev: 0,
};

/** Exponential backoff schedule clamped between baseMs and maxMs with optional jitter. */
export function computeBackoffDelay(
  attempt: number,
  baseMs = 1000,
  maxMs = 30000,
  jitterFactor = 0.2,
  randomFn: () => number = Math.random,
): number {
  const safeAttempt = Math.max(0, Math.floor(attempt));
  const raw = Math.min(maxMs, baseMs * 2 ** safeAttempt);
  if (jitterFactor <= 0) return raw;
  const spread = raw * jitterFactor;
  const offset = (randomFn() * 2 - 1) * spread;
  return Math.max(100, Math.round(raw + offset));
}

/** Pure reducer applying WebSocket snapshot/diff messages to current playback state. */
export function reducePlaybackState(
  current: PlaybackStateSnapshot,
  msg: PlaybackWsMessage,
): PlaybackStateSnapshot {
  if (msg.type === "snapshot") {
    const nextRev = msg.rev ?? msg.state.rev ?? current.rev;
    return {
      ...INITIAL_PLAYBACK_STATE,
      ...msg.state,
      user_queue: Array.isArray(msg.state.user_queue) ? msg.state.user_queue : [],
      devices: Array.isArray(msg.state.devices) ? msg.state.devices : [],
      rev: nextRev,
    };
  }
  if (msg.type === "state") {
    const nextRev = msg.rev ?? msg.state.rev ?? current.rev + 1;
    if (msg.rev !== undefined && msg.rev < current.rev) return current;
    return {
      ...current,
      ...msg.state,
      user_queue: Array.isArray(msg.state.user_queue) ? msg.state.user_queue : current.user_queue,
      devices: Array.isArray(msg.state.devices) ? msg.state.devices : current.devices,
      rev: nextRev,
    };
  }
  return current;
}

export interface MediaConnectorOptions {
  baseUrl: string;
  token?: string;
  fetchImpl?: typeof fetch;
}

export class MediaHubClient {
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: MediaConnectorOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.token = options.token ?? "";
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  private headers(): HeadersInit {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (this.token) h.Authorization = `Bearer ${this.token}`;
    return h;
  }

  async getJson<T>(path: string): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, { headers: this.headers(), credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
    return (await res.json()) as T;
  }

  async postJson<T>(path: string, body: unknown): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.headers(),
      credentials: "include",
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
    return (await res.json()) as T;
  }

  getPlaybackState(): Promise<PlaybackStateSnapshot> {
    return this.getJson<PlaybackStateSnapshot>("/api/v1/playback/state");
  }

  sendPlaybackCommand(cmd: PlaybackCommand): Promise<Record<string, unknown>> {
    return this.postJson<Record<string, unknown>>("/api/v1/playback/command", cmd);
  }

  buildWebSocketUrl(path = "/api/ws/playback"): string {
    const origin = this.baseUrl || (typeof location !== "undefined" ? location.origin : "http://localhost");
    const wsBase = origin.replace(/^http/i, "ws");
    const sep = path.includes("?") ? "&" : "?";
    return this.token ? `${wsBase}${path}${sep}token=${encodeURIComponent(this.token)}` : `${wsBase}${path}`;
  }
}

export interface PlaybackSocketOptions {
  url: string;
  onState?: (state: PlaybackStateSnapshot) => void;
  onPhase?: (phase: ConnectionPhase, attempt: number) => void;
  commandTimeoutMs?: number;
  baseBackoffMs?: number;
  maxBackoffMs?: number;
  webSocketFactory?: (url: string) => WebSocket;
}

export class PlaybackSocket {
  private ws: WebSocket | null = null;
  private state: PlaybackStateSnapshot = INITIAL_PLAYBACK_STATE;
  private phase: ConnectionPhase = "idle";
  private attempt = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private closedManually = false;
  private reqCounter = 0;
  private readonly pending = new Map<string, { resolve: (a: PlaybackAck) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();
  private readonly opts: Required<Pick<PlaybackSocketOptions, "url" | "commandTimeoutMs" | "baseBackoffMs" | "maxBackoffMs">> & PlaybackSocketOptions;

  constructor(options: PlaybackSocketOptions) {
    this.opts = {
      commandTimeoutMs: 6000,
      baseBackoffMs: 1000,
      maxBackoffMs: 30000,
      ...options,
    };
  }

  get currentState(): PlaybackStateSnapshot { return this.state; }
  get currentPhase(): ConnectionPhase { return this.phase; }

  private setPhase(phase: ConnectionPhase): void {
    this.phase = phase;
    this.opts.onPhase?.(phase, this.attempt);
  }

  connect(): void {
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;
    this.closedManually = false;
    this.setPhase(this.attempt > 0 ? "reconnecting" : "connecting");
    const factory = this.opts.webSocketFactory ?? ((u: string) => new WebSocket(u));
    const socket = factory(this.opts.url);
    this.ws = socket;

    socket.onopen = () => {
      this.attempt = 0;
      this.setPhase("connected");
    };
    socket.onmessage = (ev: MessageEvent) => {
      let msg: PlaybackWsMessage;
      try {
        msg = JSON.parse(String(ev.data)) as PlaybackWsMessage;
      } catch {
        return;
      }
      if (msg.type === "ping") {
        if (socket.readyState === 1) socket.send(JSON.stringify({ type: "pong" }));
        return;
      }
      if (msg.type === "ack") {
        const entry = this.pending.get(msg.request_id);
        if (entry) {
          clearTimeout(entry.timer);
          this.pending.delete(msg.request_id);
          entry.resolve(msg);
        }
        return;
      }
      this.state = reducePlaybackState(this.state, msg);
      this.opts.onState?.(this.state);
    };
    socket.onclose = () => {
      this.ws = null;
      this.rejectAllPending(new Error("WebSocket closed"));
      if (!this.closedManually) this.scheduleReconnect();
      else this.setPhase("closed");
    };
    socket.onerror = () => {
      socket.close();
    };
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) return;
    const delay = computeBackoffDelay(this.attempt, this.opts.baseBackoffMs, this.opts.maxBackoffMs);
    this.attempt += 1;
    this.setPhase("reconnecting");
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.closedManually) this.connect();
    }, delay);
  }

  private rejectAllPending(err: Error): void {
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.reject(err);
      this.pending.delete(id);
    }
  }

  sendCommand(cmd: PlaybackCommand): Promise<PlaybackAck> {
    if (!this.ws || this.ws.readyState !== 1) {
      return Promise.reject(new Error("Playback socket is not connected"));
    }
    const request_id = `req_${++this.reqCounter}_${Date.now()}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(request_id);
        reject(new Error(`Command timeout (${request_id})`));
      }, this.opts.commandTimeoutMs);
      this.pending.set(request_id, { resolve, reject, timer });
      this.ws!.send(JSON.stringify({ type: "command", request_id, ...cmd }));
    });
  }

  sendReport(report: { device_id: string; device_name: string; position_ms: number; is_playing: boolean; track?: PlaybackTrack | null }): void {
    if (!this.ws || this.ws.readyState !== 1) return;
    this.ws.send(JSON.stringify({ type: "report", ...report }));
  }

  close(): void {
    this.closedManually = true;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.rejectAllPending(new Error("Socket closed manually"));
    this.ws?.close();
    this.ws = null;
    this.setPhase("closed");
  }
}
