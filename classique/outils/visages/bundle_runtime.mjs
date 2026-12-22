import { build } from "esbuild";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const lite = req.resolve("@openbone/core/lite");
await build({
  entryPoints: [new URL("./entry.mjs", import.meta.url).pathname], bundle: true, format: "iife", globalName: "OpenBone", minify: true, target: "es2019",
  outfile: process.argv[2], legalComments: "none",
  banner: { js: "/*! OpenBone runtime (core lite, runtime, render-canvas) 0.4.20 — MIT License, © UX Century and OpenBone contributors — https://github.com/UXCentury/open-bone */" },
  plugins: [{ name: "core-lite", setup(b) { b.onResolve({ filter: /^@openbone\/core$/ }, () => ({ path: lite })); } }],
});
