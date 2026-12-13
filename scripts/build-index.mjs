// Builds index/assets.json: the one sorted list, from every index/<family>.json.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { kindForFamily, sortEntries } from './check.mjs';

const FIELDS = {
  path: 'repo relative path',
  kind: 'cutout | background | prop | fx | palette | font | reference',
  width: 'pixels',
  height: 'pixels',
  bytes: 'file size on disk',
  sha256: 'hash of the file as committed',
  license: 'SPDX id: CC-BY-4.0 (images) or OFL-1.1 (fonts)',
  origin: 'what produced it: tool, prompt id, source sheet, or hand drawn',
  area: 'interior | exterior (only where a family mixes rooms and outdoor plates)',
  facade: 'facade variant id of an outdoor plate, must equal locks/master-<place>.json',
  status: 'keep | regenerate',
  notes: 'free text',
};

export function buildIndex(root) {
  const indexDir = join(root, 'index');
  const files = existsSync(indexDir)
    ? readdirSync(indexDir).filter((file) => file.endsWith('.json') && file !== 'assets.json').sort()
    : [];
  const assets = [];
  const families = [];
  for (const file of files) {
    const family = basename(file, '.json');
    const parsed = JSON.parse(readFileSync(join(indexDir, file), 'utf8'));
    const entries = Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
    families.push({ name: family, kind: kindForFamily(family), file: `index/${file}`, count: entries.length });
    for (const entry of entries) assets.push(entry);
  }
  return {
    version: 1,
    generatedBy: 'npm run assets:index',
    families,
    fields: FIELDS,
    assets: sortEntries(assets),
  };
}

function main() {
  const root = resolve(process.argv[2] ?? process.cwd());
  const index = buildIndex(root);
  const out = join(root, 'index', 'assets.json');
  writeFileSync(out, `${JSON.stringify(index, null, 2)}\n`);
  console.log(`index/assets.json: ${index.assets.length} asset(s) from ${index.families.length} family(ies)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
