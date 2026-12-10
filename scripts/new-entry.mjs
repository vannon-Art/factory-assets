// Prints one index entry, measured from the real file.
// Usage: node scripts/new-entry.mjs <path> [--kind cutout] [--origin "..."] [--notes "..."] [--status keep] [--license internal]

import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectFile } from './lib/image.mjs';

function flag(name, fallback = null) {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function main() {
  const relative = process.argv[2];
  if (!relative || relative.startsWith('--')) {
    console.error('usage: node scripts/new-entry.mjs <path> [--kind cutout] [--origin "..."] [--notes "..."] [--status keep]');
    process.exit(2);
  }
  const root = resolve(process.env.ASSET_ROOT ?? process.cwd());
  const path = relative.replace(/\\/g, '/');
  const info = inspectFile(join(root, path));
  const entry = {
    path,
    kind: flag('kind', path.split('/')[0].replace(/s$/, '')),
    width: info.width,
    height: info.height,
    bytes: info.bytes,
    sha256: info.sha256,
    license: flag('license', 'internal'),
    origin: flag('origin', ''),
    status: flag('status', 'keep'),
    notes: flag('notes', ''),
  };
  if (info.alpha && info.alpha.hasAlphaChannel) {
    entry.alpha = {
      hasAlpha: info.alpha.hasAlphaChannel,
      transparentPixels: info.alpha.transparentPixels,
      cornersTransparent: info.alpha.cornersTransparent,
    };
  }
  console.log(JSON.stringify(entry, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
