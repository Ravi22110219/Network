import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ["recharts"],
          network: ["cytoscape", "react-cytoscapejs"],
          maps: ["leaflet", "react-leaflet", "world-countries"],
        },
      },
    },
  },
});
