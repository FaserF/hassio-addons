/**
 * Deterministic 2-deck WebAudio state machine (Deck A & Deck B) with
 * atomic role swap, N+1/N+2 prefetching, Album-Aware Gapless mode, and Stall-Guard.
 */

export type DeckId = "A" | "B";

export type DeckState =
  | "IDLE"
  | "PREFETCHING"
  | "STANDBY"
  | "FADING_IN"
  | "ACTIVE"
  | "FADING_OUT"
  | "RELEASE";

export type AutomixMode = "off" | "classic_crossfade" | "smart_dj_bass_swap" | "album_gapless_aware";

export interface TrackMeta {
  id: string;
  title: string;
  artist: string;
  album?: string;
  trackNumber?: number;
  durationSec: number;
}

export interface DeckSnapshot {
  id: DeckId;
  state: DeckState;
  track: TrackMeta | null;
  gain: number;
  bassCutActive: boolean;
}

const VALID_TRANSITIONS: Record<DeckState, readonly DeckState[]> = {
  IDLE: ["PREFETCHING"],
  PREFETCHING: ["STANDBY", "RELEASE", "IDLE"],
  STANDBY: ["FADING_IN", "ACTIVE", "RELEASE"],
  FADING_IN: ["ACTIVE", "RELEASE"],
  ACTIVE: ["FADING_OUT", "RELEASE"],
  FADING_OUT: ["RELEASE"],
  RELEASE: ["IDLE"],
};

export function canTransitionDeck(from: DeckState, to: DeckState): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}

export function shouldUseGapless(
  mode: AutomixMode,
  current: TrackMeta | null,
  next: TrackMeta | null,
): boolean {
  if (mode !== "album_gapless_aware" || !current || !next) return false;
  if (!current.album || !next.album) return false;
  if (current.album.trim().toLowerCase() !== next.album.trim().toLowerCase()) return false;
  if (typeof current.trackNumber === "number" && typeof next.trackNumber === "number") {
    return next.trackNumber === current.trackNumber + 1;
  }
  return true;
}

export function clampCrossfadeSeconds(seconds: number): number {
  return Math.max(0, Math.min(20, Number.isFinite(seconds) ? seconds : 0));
}

export class DualDeckStateMachine {
  private decks: Record<DeckId, DeckSnapshot> = {
    A: { id: "A", state: "IDLE", track: null, gain: 0, bassCutActive: false },
    B: { id: "B", state: "IDLE", track: null, gain: 0, bassCutActive: false },
  };
  private activeDeckId: DeckId = "A";
  private prefetchQueue: TrackMeta[] = [];
  private stallTriggered = false;

  getActiveDeck(): DeckSnapshot {
    return { ...this.decks[this.activeDeckId] };
  }

  getStandbyDeck(): DeckSnapshot {
    const id: DeckId = this.activeDeckId === "A" ? "B" : "A";
    return { ...this.decks[id] };
  }

  getSnapshot(): { active: DeckId; decks: Record<DeckId, DeckSnapshot>; prefetched: TrackMeta[] } {
    return {
      active: this.activeDeckId,
      decks: { A: { ...this.decks.A }, B: { ...this.decks.B } },
      prefetched: [...this.prefetchQueue],
    };
  }

  private transition(id: DeckId, next: DeckState): void {
    const deck = this.decks[id];
    if (!canTransitionDeck(deck.state, next)) {
      throw new Error(`Invalid deck transition on ${id}: ${deck.state} -> ${next}`);
    }
    deck.state = next;
  }

  loadActive(track: TrackMeta): void {
    const deck = this.decks[this.activeDeckId];
    if (deck.state === "RELEASE") this.transition(this.activeDeckId, "IDLE");
    if (deck.state === "IDLE") {
      deck.track = track;
      this.transition(this.activeDeckId, "PREFETCHING");
      this.transition(this.activeDeckId, "STANDBY");
      this.transition(this.activeDeckId, "ACTIVE");
      deck.gain = 1;
      deck.bassCutActive = false;
    }
  }

  queueLookahead(nPlusOne: TrackMeta | null, nPlusTwo: TrackMeta | null = null): void {
    this.prefetchQueue = [nPlusOne, nPlusTwo].filter((t): t is TrackMeta => t !== null);
    const standbyId: DeckId = this.activeDeckId === "A" ? "B" : "A";
    const standby = this.decks[standbyId];
    if (nPlusOne && standby.state === "IDLE") {
      standby.track = nPlusOne;
      this.transition(standbyId, "PREFETCHING");
      this.transition(standbyId, "STANDBY");
      standby.gain = 0;
    }
  }

  beginTransition(mode: AutomixMode, crossfadeSec: number): { effectiveCrossfadeSec: number; gapless: boolean } {
    const active = this.decks[this.activeDeckId];
    const standbyId: DeckId = this.activeDeckId === "A" ? "B" : "A";
    const standby = this.decks[standbyId];
    const gapless = shouldUseGapless(mode, active.track, standby.track);
    const effective = mode === "off" || gapless ? 0 : clampCrossfadeSeconds(crossfadeSec);
    if (active.state === "ACTIVE") this.transition(this.activeDeckId, "FADING_OUT");
    if (standby.state === "STANDBY") {
      this.transition(standbyId, effective > 0 ? "FADING_IN" : "ACTIVE");
    }
    return { effectiveCrossfadeSec: effective, gapless };
  }

  completeSwap(): DeckId {
    const oldId = this.activeDeckId;
    const newId: DeckId = oldId === "A" ? "B" : "A";
    const oldDeck = this.decks[oldId];
    const newDeck = this.decks[newId];
    if (oldDeck.state === "FADING_OUT" || oldDeck.state === "ACTIVE") {
      this.transition(oldId, "RELEASE");
      this.transition(oldId, "IDLE");
      oldDeck.track = null;
      oldDeck.gain = 0;
      oldDeck.bassCutActive = false;
    }
    if (newDeck.state === "FADING_IN") this.transition(newId, "ACTIVE");
    newDeck.gain = 1;
    newDeck.bassCutActive = false;
    this.activeDeckId = newId;
    this.stallTriggered = false;
    return newId;
  }

  triggerStallGuard(): { recovered: boolean; fallbackAction: "hard_cut" | "relay_fallback" } {
    if (!this.stallTriggered) {
      this.stallTriggered = true;
      const standbyId: DeckId = this.activeDeckId === "A" ? "B" : "A";
      if (this.decks[standbyId].state === "STANDBY" || this.decks[standbyId].state === "FADING_IN") {
        this.completeSwap();
        return { recovered: true, fallbackAction: "hard_cut" };
      }
    }
    return { recovered: false, fallbackAction: "relay_fallback" };
  }
}
