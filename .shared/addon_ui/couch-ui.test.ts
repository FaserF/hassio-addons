// SPDX-License-Identifier: MIT
import { describe, expect, it } from "vitest";
import { encodeQrMatrix } from "./QrMatrix";
import { isAndroidUserAgent } from "./SmartAndroidJoinBanner";
import { FaserfGithubLinks } from "@faserf/update-client";

describe("Couch UI & QR primitives", () => {
  it("encodes deterministic ISO QR matrices with finder patterns", () => {
    const m1 = encodeQrMatrix("https://hub.example.org/?nexscore_room=AB234");
    const m2 = encodeQrMatrix("https://hub.example.org/?nexscore_room=AB234");
    expect(m1.length).toBeGreaterThanOrEqual(21);
    expect(m1.length).toBe(m1[0].length);
    expect(m1).toEqual(m2);
    // Top-left 7x7 finder outer corners are dark
    expect(m1[0][0]).toBe(true);
    expect(m1[0][6]).toBe(true);
    expect(m1[6][0]).toBe(true);
    expect(m1[3][3]).toBe(true);
  });

  it("matches strictly Android user agents without false-positive iPhone Mobile UAs", () => {
    expect(isAndroidUserAgent("Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Mobile")).toBe(true);
    expect(isAndroidUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Mobile/15E148")).toBe(false);
    expect(isAndroidUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
  });

  it("resolves trusted GitHub latest APK assets and falls back cleanly", () => {
    const apk = FaserfGithubLinks.resolvePreferredAndroidApkAsset(
      {
        assets: [
          { name: "app-arm64.apk", browser_download_url: "https://github.com/FaserF/Cevlon/releases/download/v1/app-arm64.apk" },
          { name: "app-universal.apk", browser_download_url: "https://github.com/FaserF/Cevlon/releases/download/v1/app-universal.apk" },
          { name: "evil.apk", browser_download_url: "https://evil.example/evil.apk" },
        ],
      },
      "FaserF/Cevlon",
    );
    expect(apk).toContain("app-universal.apk");
    expect(FaserfGithubLinks.latestReleaseWebUrl("FaserF/Cevlon")).toBe(
      "https://github.com/FaserF/Cevlon/releases/latest",
    );
  });
});
