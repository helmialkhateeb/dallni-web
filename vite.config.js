import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5173, host: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react-router")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/react/")) return "react-vendor";
          if (id.includes("node_modules/leaflet") || id.includes("node_modules/react-leaflet")) {
            return "map";
          }
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
