// Prints one index entry, measured from the real file. With --append it also
// writes the entry into index/<family>.json, sorted, replacing an entry with the
// same path. Width, height, bytes and sha256 always come from the file itself.
//
// Usage: node scripts/new-entry.mjs <path> [--kind cutout] [--origin "..."] [--notes "..."]
//        [--status keep] [--license CC-BY-4.0|OFL-1.1] [--corner-rule vignette] [--append]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectFile } from './lib/image.mjs';
import { sortEntries } from './check.mjs';

function flag(name, fallback = null) {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

export function appendEntry(root, entry) {
  const family = entry.path.split('/')[0];
  const file = join(root, 'index', `${family}.json`);
  let entries = [];
  // A family index may carry a top-level wrapper next to its entries, e.g.
  // `canvases`. `--append` changes the entry list only and writes the wrapper
  // back unchanged; losing it would drop a family's declared canvases.
  let wrapper = null;
  if (existsSync(file)) {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    if (Array.isArray(parsed)) {
      entries = parsed;
    } else {
      entries = Array.isArray(parsed.entries) ? parsed.entries : [];
      wrapper = { ...parsed };
    }
  }
  entries = entries.filter((existing) => existing.path !== entry.path);
  entries.push(entry);
  mkdirSync(join(root, 'index'), { recursive: true });
  const sorted = sortEntries(entries);
  const output = wrapper ? { ...wrapper, entries: sorted } : sorted;
  writeFileSync(file, `${JSON.stringify(output, null, 2)}\n`);
  return file;
}

function main() {
  const relative = process.argv[2];
  if (!relative || relative.startsWith('--')) {
    console.error('usage: node scripts/new-entry.mjs <path> [--kind cutout] [--origin "..."] [--notes "..."] [--status keep] [--append]');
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
    // Measured from the file, never typed. The check compares it with the size
    // on disk and with the family canvas list.
    canvas: Number.isFinite(info.width) && Number.isFinite(info.height) ? `${info.width}x${info.height}` : null,
    bytes: info.bytes,
    sha256: info.sha256,
    // Never `internal`: LICENSING.md allows CC-BY-4.0 for images and OFL-1.1
    // for fonts, and `assets:check` refuses anything else.
    license: flag('license', 'CC-BY-4.0'),
    origin: flag('origin', ''),
    status: flag('status', 'keep'),
    notes: flag('notes', ''),
  };
  const cornerRule = flag('corner-rule', null);
  if (cornerRule) entry.cornerRule = cornerRule;
  // Optional metadata a family needs on top of the common fields. They are only
  // written when the flag is given, so other families keep their entry shape.
  const role = flag('role', null);
  if (role) entry.role = role;
  const view = flag('view', null);
  if (view) entry.view = view;
  const hasText = flag('has-text', null);
  if (hasText !== null) entry.hasText = hasText === 'true';
  const canvas = flag('canvas', null);
  if (canvas) entry.canvas = canvas;
  // Cast inventory (scripts/lib/matrix.mjs): written only when given.
  for (const key of ['character', 'pose', 'emotion', 'angle', 'framing', 'gaze']) {
    const value = flag(key, null);
    if (value) entry[key] = value;
  }
  const emptyBackground = flag('empty-background', null);
  if (emptyBackground !== null) entry.emptyBackground = emptyBackground === 'true';
  // Areal: a room is `interior`, a street or courtyard plate is `exterior`.
  // Written only when given, so families without the split keep their shape.
  const area = flag('area', null);
  if (area) entry.area = area;
  // Facade variant of an outdoor plate, checked against locks/master-<place>.json.
  const facade = flag('facade', null);
  if (facade) entry.facade = facade;
  if (info.alpha && info.alpha.hasAlphaChannel) {
    entry.alpha = {
      hasAlpha: info.alpha.hasAlphaChannel,
      transparentPixels: info.alpha.transparentPixels,
      cornersTransparent: info.alpha.cornersTransparent,
    };
  }
  if (process.argv.includes('--append')) {
    const file = appendEntry(root, entry);
    console.error(`appended ${path} to ${file.replace(`${root}/`, '')}`);
  }
  console.log(JSON.stringify(entry, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
