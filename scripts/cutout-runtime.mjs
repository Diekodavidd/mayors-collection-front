/* The dashboard's photo cut-out runs on onnxruntime-web. This puts its three files next to the
   models in public/ai before the site starts or builds, so they don't have to live in the repo. */
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const from = new URL('../node_modules/onnxruntime-web/dist/', import.meta.url);
const to = new URL('../public/ai/', import.meta.url);
await mkdir(to, { recursive: true });
for (const [source, name] of [
  ['ort.wasm.min.js', 'ort.js'],
  ['ort-wasm-simd-threaded.mjs', 'runtime.js'],
  ['ort-wasm-simd-threaded.wasm', 'runtime.wasm'],
]) await copyFile(fileURLToPath(new URL(source, from)), fileURLToPath(new URL(name, to)));
