import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { createFaserfPwaConfig } from "../../.shared/pwa-core/src/vite-pwa-preset";

const pwaBase = createFaserfPwaConfig({
  name: "WhatsApp Gateway",
  shortName: "WA Gateway",
  description: "WhatsApp Web Gateway and Management Dashboard for Home Assistant",
  themeColor: "#00a884",
  backgroundColor: "#0b141a",
  denyPaths: [/^\/logs/, /^\/health/, /^\/send_message/, /^\/session/, /^\/api\//],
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
        categories: ["utilities", "productivity", "social"],
        shortcuts: [
          {
            name: "Chats",
            short_name: "Chats",
            description: "Open WhatsApp Chat View",
            url: "./#chats",
            icons: [{ src: "pwa-192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Moderation",
            short_name: "Moderation",
            description: "Open Group Moderation",
            url: "./#moderation",
            icons: [{ src: "pwa-192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Telegram Bridge",
            short_name: "Telegram",
            description: "Open Telegram Bridge Settings",
            url: "./#telegram",
            icons: [{ src: "pwa-192.png", sizes: "192x192", type: "image/png" }],
          },
        ],
      },
    }),
  ],
  base: "./",
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "../../.shared/addon_ui"),
      "@faserf/pwa-core": path.resolve(__dirname, "../../.shared/pwa-core/src"),
      "@faserf/ui-core/theme": path.resolve(__dirname, "../../.shared/ui-core/src/theme.ts"),
      "@faserf/ui-core": path.resolve(__dirname, "../../.shared/ui-core/src/pure.ts"),
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
      "framer-motion": path.resolve(__dirname, "node_modules/framer-motion"),
      "lucide-react": path.resolve(__dirname, "node_modules/lucide-react"),
    },
  },
  build: {
    outDir: "../app/dist-ui",
    emptyOutDir: true,
    assetsDir: "assets",
    sourcemap: false,
  },
});
