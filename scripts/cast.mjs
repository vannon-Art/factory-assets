// Builds cast/<character>.json from index/cutouts.json.
//
// One file per character, flat folder. Cells per framing, each 8 poses × 10
// emotions, and inside each cell the angles that really have a file. The gaps are
// computed from the empty cells, never typed by hand. Run it twice: same output.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHARACTERS, castForCharacter } from './lib/matrix.mjs';

export function readCutoutEntries(root) {
  const file = join(root, 'index', 'cutouts.json');
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  return Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
}

export function buildCast(root) {
  // A dropped cutout or a superseded one is not cast material: the audit marks
  // them in the index and the pack must not offer them as a filled cell.
  const entries = readCutoutEntries(root).filter((entry) => entry.status !== 'drop' && !entry.supersededBy);
  return CHARACTERS.map((character) => castForCharacter(character, entries));
}

export function writeCast(root) {
  const packs = buildCast(root);
  const dir = join(root, 'cast');
  mkdirSync(dir, { recursive: true });
  for (const pack of packs) {
    writeFileSync(join(dir, `${pack.character}.json`), `${JSON.stringify(pack, null, 2)}\n`);
  }
  return { packs, dir };
}

function main() {
  const root = resolve(process.argv[2] ?? process.cwd());
  const entries = readCutoutEntries(root);
  const { packs } = writeCast(root);
  for (const pack of packs) {
    console.log(
      `cast/${pack.character}.json: ${pack.counts.filledCells} filled cell(s), ` +
        `${pack.counts.emptyCells} empty, ${pack.counts.unfiled} unfiled asset(s)`,
    );
  }
  console.log(`cast/: ${packs.length} pack(s) from ${entries.length} cutout entry(ies)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
