import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CollectionView } from "../components/CollectionView";
import { RightDrawer } from "../components/RightDrawer";
import { StorePanel } from "../components/StoreAndProfile";

describe("Revera Media Hub PWA components", () => {
  it("lists all 6 README community plugins plus ha-smarthome-launcher in StorePanel", () => {
    render(
      <StorePanel
        extensions={[]}
        availableExtensions={[]}
        repos={[]}
        onRefresh={vi.fn()}
        onAddRepo={vi.fn().mockResolvedValue(undefined)}
        onUploadZip={vi.fn().mockResolvedValue(undefined)}
        onToggleExtension={vi.fn().mockResolvedValue(undefined)}
        onApproveUpdate={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    for (const label of [
      "Melzo-Extension",
      "scadify-soundcloud",
      "solid-source-myspoti",
      "lossless-flac-myspoti",
      "youtubemusic-myspoti",
      "orpheon-fresh-home",
      "ha-smarthome-launcher",
    ]) {
      expect(screen.getByText(new RegExp(label, "i"))).toBeTruthy();
    }
  });

  it("renders CollectionView with tracks and play controls", () => {
    const onPlay = vi.fn();
    render(
      <CollectionView
        title="Midnight Mix"
        items={[{ title: "Track One", artist: "Artist A" }]}
        onBack={vi.fn()}
        onPlayTrack={onPlay}
        onEnqueue={vi.fn()}
      />,
    );
    expect(screen.getByText("Midnight Mix")).toBeTruthy();
    expect(screen.getByText("Track One")).toBeTruthy();
    expect(screen.getByRole("button", { name: /play all/i })).toBeTruthy();
  });

  it("renders RightDrawer queue tab with items", () => {
    render(
      <RightDrawer
        queue={[{ title: "Queued Song", artist: "Band B" }]}
        currentTrack={{ title: "Queued Song", artist: "Band B" }}
        lyrics={["Line 1"]}
        romanization={[]}
        trackInfo={[]}
        onPlayTrack={vi.fn()}
        onRemoveQueue={vi.fn()}
        onClearQueue={vi.fn()}
      />,
    );
    expect(screen.getByText("Queued Song")).toBeTruthy();
    expect(screen.getByText(/Up Next \(1\)/)).toBeTruthy();
  });
});
