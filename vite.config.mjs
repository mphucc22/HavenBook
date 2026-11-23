import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        // Preserve the browser's Host so the API's same-origin check also works in dev.
        changeOrigin: false,
      },
    },
  },
  build: { outDir: "dist" },
});
