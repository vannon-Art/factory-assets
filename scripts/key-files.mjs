// Keys an explicit list of chroma sources with the same keyer as key.mjs.
//
// The batch pipeline needs to key files that are not in SOURCES yet: the
// generated raws land in references/ first, are measured, and only then are
// they filed. This script does exactly the keying half of key.mjs for named
// files, so a batch can run without editing the source table.
//
// Usage:
//   node scripts/key-files.mjs --files references/a.png,references/b.png \
//     [--out cutouts] [--margin 4] [--key green]
//
// Prints one JSON line per file with the measured width, height, coverage,
// soft edge and content box. Writes cutouts/<name>.png with the same bytes the
// keyer in key.mjs would write.

import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { writePng } from './lib/png.mjs';
import { KEYS, MARGIN, keyPixels } from './key.mjs';

function flag(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

async function readRgba(file) {
  const { data, info } = await sharp(file, { failOn: 'error' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`${file}: ${info.channels} channels after ensureAlpha, want 4`);
  return { data, width: info.width, height: info.height };
}

async function main() {
  const root = resolve(process.cwd());
  const files = flag('files', '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (!files.length) {
    console.error('usage: node scripts/key-files.mjs --files a.png,b.png [--out cutouts]');
    process.exit(2);
  }
  const outDir = resolve(root, flag('out', 'cutouts'));
  const margin = Number(flag('margin', String(MARGIN)));
  const keyName = flag('key', 'green');
  const chroma = KEYS[keyName];
  if (!chroma) {
    console.error(`unknown key "${keyName}", known: ${Object.keys(KEYS).join(', ')}`);
    process.exit(2);
  }
  mkdirSync(outDir, { recursive: true });
  for (const relative of files) {
    const input = resolve(root, relative);
    const raw = await readRgba(input);
    const keyed = keyPixels(raw.data, raw.width, raw.height, { margin, key: chroma });
    if (keyed.empty) {
      console.error(`${relative}: every pixel keyed out, nothing to write`);
      process.exit(1);
    }
    const name = basename(relative).replace(/\.[a-z0-9]+$/, '');
    const output = join(outDir, `${name}.png`);
    writeFileSync(output, writePng(keyed.pixels, keyed.width, keyed.height));
    console.log(
      JSON.stringify({
        source: relative,
        out: `${flag('out', 'cutouts')}/${basename(output)}`,
        width: keyed.width,
        height: keyed.height,
        coverage: Number(keyed.coverage.toFixed(2)),
        softEdge: keyed.softEdge,
        box: keyed.box,
      }),
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
