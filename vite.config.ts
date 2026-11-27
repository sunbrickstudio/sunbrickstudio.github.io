import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tempOutDir = path.resolve(__dirname, ".vite-dist");

function promoteRootBundlePlugin() {
  return {
    name: "promote-root-bundle",
    closeBundle() {
      if (!fs.existsSync(tempOutDir)) return;

      const targetBundles = path.resolve(__dirname, "bundles");
      if (fs.existsSync(targetBundles)) {
        fs.rmSync(targetBundles, { recursive: true, force: true });
      }

      const builtIndex = path.resolve(tempOutDir, "index.html");
      const builtBundles = path.resolve(tempOutDir, "bundles");

      if (fs.existsSync(builtIndex)) {
        fs.copyFileSync(builtIndex, path.resolve(__dirname, "index.html"));
      }
      if (fs.existsSync(builtBundles)) {
        fs.cpSync(builtBundles, targetBundles, { recursive: true });
      }

      fs.rmSync(tempOutDir, { recursive: true, force: true });
    },
  };
}

export default defineConfig(({ command }) => ({
  root: path.resolve(__dirname, "studio-src"),
  base: "/",
  publicDir: command === "serve" ? path.resolve(__dirname) : false,
  plugins: [react(), ...(command === "build" ? [promoteRootBundlePlugin()] : [])],
  server: {
    fs: {
      allow: [__dirname],
    },
  },
  build: {
    outDir: tempOutDir,
    emptyOutDir: true,
    assetsDir: "bundles",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ["motion", "lucide-react"],
          vendor: ["react", "react-dom"],
        },
      },
    },
  },
}));
