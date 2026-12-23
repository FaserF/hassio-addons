import { describe, expect, it } from "vitest";
import {
  INITIAL_PLAYBACK_STATE,
  computeBackoffDelay,
  reducePlaybackState,
} from "../shared/ui-core/media-connector";
import { FASERF_SPRINGS, dampingFromRatio } from "../shared/ui-core/motion";

describe("playbackSocket sync & motion tokens", () => {
  it("computes bounded reconnect backoff", () => {
    expect(computeBackoffDelay(0, 1000, 30000, 0)).toBe(1000);
    expect(computeBackoffDelay(3, 1000, 30000, 0)).toBe(8000);
    expect(computeBackoffDelay(12, 1000, 30000, 0)).toBe(30000);
  });

  it("applies snapshots and ignores stale diffs", () => {
    const snap = reducePlaybackState(INITIAL_PLAYBACK_STATE, {
      type: "snapshot",
      rev: 5,
      state: { is_playing: true, volume: 0.7 },
    });
    expect(snap.is_playing).toBe(true);
    expect(snap.volume).toBe(0.7);
    const stale = reducePlaybackState(snap, {
      type: "state",
      rev: 4,
      state: { is_playing: false },
    });
    expect(stale.is_playing).toBe(true);
  });

  it("exposes FaserF spring motion presets", () => {
    expect(dampingFromRatio(1, 400, 1)).toBe(40);
    expect(FASERF_SPRINGS.snappy.stiffness).toBe(520);
  });
});
