import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { createFaserfPwaConfig } from "@faserf/pwa-core";

const pwaBase = createFaserfPwaConfig({
  name: "Revera Media Hub",
  shortName: "Media Hub",
  description: "Revera Media Hub PWA for Home Assistant",
  themeColor: "#07070b",
  backgroundColor: "#07070b",
  denyPaths: [/^\/api\//, /^\/ws/, /^\/health/, /^\/stream/],
});

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      ...pwaBase,
      manifest: {
        ...pwaBase.manifest,
        start_url: ".",
        scope: ".",
        orientation: "any",
      },
    }),
  ],
  base: "./",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom"],
          "vendor-motion": ["framer-motion"],
          "vendor-icons": ["lucide-react"],
        },
      },
    },
  },
});
