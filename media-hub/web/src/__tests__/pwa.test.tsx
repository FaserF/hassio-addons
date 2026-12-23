import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CollectionView } from "../components/CollectionView";
import { RightDrawer } from "../components/RightDrawer";
import { StorePanel } from "../components/StoreAndProfile";
import * as api from "../lib/api";

describe("SmartHome Launcher Media Hub PWA components", () => {
  it("renders SmartHome Launcher Store redirect card and syncs audio extensions", async () => {
    const onRefresh = vi.fn();
    const onNotify = vi.fn();
    const fetchSpy = vi.spyOn(api, "apiFetch").mockResolvedValue({
      checked_repos: 2,
      updates_available: 1,
    });

    render(
      <StorePanel
        extensions={[
          {
            id: "ext-a",
            name: "Audio A",
            version: "1.0.0",
            author: "FaserF",
            enabled: true,
            private: false,
            error_count: 0,
            last_error: "",
          },
          {
            id: "ext-b",
            name: "Audio B",
            version: "1.0.0",
            author: "FaserF",
            enabled: false,
            private: false,
            error_count: 0,
            last_error: "",
          },
          {
            id: "ext-c",
            name: "Audio C",
            version: "1.1.0",
            author: "FaserF",
            enabled: true,
            private: false,
            error_count: 0,
            last_error: "",
            pending_update: { version: "1.2.0" },
          },
        ]}
        repos={[{ url: "https://example.com/index.json" }]}
        onRefresh={onRefresh}
        onNotify={onNotify}
      />,
    );

    expect(screen.getByText("Managed in SmartHome Launcher Store")).toBeTruthy();
    expect(screen.getByTestId("active-audio-extensions-badge").textContent).toContain("2 active audio extensions");

    const openLink = screen.getByRole("link", { name: /Open SmartHome Launcher Store/i });
    expect(openLink.getAttribute("href")).toBe("faserf-app://store");

    const repoLink = screen.getByRole("link", { name: /Official Plugins Repository/i });
    expect(repoLink.getAttribute("href")).toBe("https://github.com/FaserF/smarthome-launcher/tree/main/plugins");

    fireEvent.click(screen.getByRole("button", { name: /Sync Installed Audio Extensions/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith("/api/v1/extensions/check-updates", { method: "POST" });
      expect(onRefresh).toHaveBeenCalledTimes(1);
      expect(onNotify).toHaveBeenCalledWith(expect.stringContaining("1 update(s) available"));
    });

    fetchSpy.mockRestore();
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
