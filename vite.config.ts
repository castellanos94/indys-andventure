import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  // Use repository subpath when building for GitHub Pages
  base: command === "build" ? "/indys-andventure/" : "/",
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
  },
}));
