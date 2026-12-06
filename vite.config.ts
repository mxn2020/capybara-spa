import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const cg = process.env.BUILD_TARGET === "cg";
const bytebrewEntry = fileURLToPath(
  new URL(cg ? "./src/platform/bytebrew-cg.ts" : "./src/platform/bytebrew-hub.ts", import.meta.url),
);
const bytebrewSdk = fileURLToPath(new URL("./src/platform/bytebrew-sdk-noop.ts", import.meta.url));

export default defineConfig({
  base: "./",
  resolve: {
    alias: [
      { find: "@spa/bytebrew", replacement: bytebrewEntry },
      ...(cg ? [] : [{ find: "bytebrew-web-sdk", replacement: bytebrewSdk }]),
    ],
  },
  build: {
    target: "es2022",
    outDir: cg ? "dist-cg" : "dist",
    chunkSizeWarningLimit: 900,
  },
});
