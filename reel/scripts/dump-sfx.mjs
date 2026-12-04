// Prints the compiled SFX table as JSON (used by measure_offset.py and the review).
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
const outfile = '.remotion/sfx-dump.mjs';
fs.mkdirSync('.remotion', { recursive: true });
await build({ entryPoints: ['src/sfx.ts'], bundle: true, platform: 'node', format: 'esm', outfile, external: ['remotion', 'react', 'react/jsx-runtime'], logLevel: 'silent' });
const mod = await import(pathToFileURL(outfile).href);
console.log(JSON.stringify(mod.SFX, null, 1));
