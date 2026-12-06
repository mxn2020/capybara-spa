// Dev-only headless win-rate sim. The Vite app never imports this file.
import * as esbuild from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "capy-fast-"));
const outfile = join(dir, "trial.mjs");

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ["tools/trial.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile,
  logLevel: "silent",
});

const mod = await import(pathToFileURL(outfile).href);
process.stdout.write(`${mod.report()}\n`);
