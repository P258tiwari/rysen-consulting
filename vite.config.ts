import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The server bundle includes its dependencies, so the production image needs no node_modules.
  ssr: { noExternal: true },
  build: isSsrBuild ? { outDir: "dist-ssr", copyPublicDir: false } : {},
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8787",
      "/sitemap.xml": "http://127.0.0.1:8787",
    },
  },
}));
