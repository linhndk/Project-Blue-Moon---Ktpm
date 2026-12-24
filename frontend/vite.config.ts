import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
          // Docker Compose exposes the API through Nginx on port 80.
          target: "http://127.0.0.1",
        changeOrigin: true
      }
    }
  }
});
