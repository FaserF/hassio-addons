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
    alias: [
      { find: /^@faserf\/pwa-core$/, replacement: path.resolve(__dirname, "src/shared/pwa-core") },
      { find: /^@shared\/(.*)$/, replacement: path.resolve(__dirname, "src/shared/addon_ui/$1") },
      { find: /^@shared$/, replacement: path.resolve(__dirname, "src/shared/addon_ui") },
    ],
  },
});
