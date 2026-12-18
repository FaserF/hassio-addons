import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "../../.shared/addon_ui"),
      "react": path.resolve(__dirname, "node_modules/react"),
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
