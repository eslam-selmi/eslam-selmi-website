import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
export default defineConfig({
  base: "./",
  root: __dirname,
  publicDir: path.resolve(__dirname, "../public"),
  plugins: [react(), tailwindcss()],
  resolve: { alias: [
    { find: "@tanstack/react-router", replacement: path.resolve(__dirname, "shim.tsx") },
    { find: "@", replacement: path.resolve(__dirname, "../src") },
  ] },
  build: { outDir: path.resolve(__dirname, "dist"), emptyOutDir: true },
});
