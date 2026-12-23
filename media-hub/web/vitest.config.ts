import path from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    exclude: ["e2e/**", "node_modules/**", "dist/**"],
    server: { deps: { inline: [/^@faserf\//] } },
  },
  resolve: {
    alias: {
      "@faserf/pwa-core": path.resolve(__dirname, "src/shared/pwa-core"),
      "@faserf/ui-core/pure": path.resolve(__dirname, "src/shared/ui-core/pure.ts"),
      "@faserf/ui-core/media-connector": path.resolve(__dirname, "node_modules/@faserf/ui-core/dist/media-connector.js"),
      "@faserf/ui-core/theme": path.resolve(__dirname, "src/shared/ui-core/theme.ts"),
      "@faserf/ui-core": path.resolve(__dirname, "src/shared/ui-core/pure.ts"),
      "@shared": path.resolve(__dirname, "src/shared/addon_ui"),
    },
  },
});
