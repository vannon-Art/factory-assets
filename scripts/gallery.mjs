// Rebuilds README.md from the family indexes and the files on disk.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { audit, familyStandard } from './check.mjs';
import { ANGLES, CHARACTERS, CUTOUT_FAMILY, FRAMINGS, castForCharacter } from './lib/matrix.mjs';

function esc(text) {
  return String(text ?? '').replace(/\|/g, '\\|');
}

function standardText(standard) {
  return standard ? `\`${standard.key}\`` : 'none yet, all sizes differ';
}

function familySection(family, standard) {
  const lines = [];
  const entries = [...family.entries];
  lines.push(`## ${family.name}`, '');
  // A family whose entries all carry `canvas: "own"` has no family canvas by
  // construction (the proto family: prototypes and one-offs). Printing a
  // measured "standard" for it would contradict its own index and the check.
  const ownCanvasOnly = entries.length > 0 && entries.every((entry) => entry.canvas === 'own');
  const canvasLine = family.canvases
    ? `Declared canvases: ${family.canvases.map((canvas) => `\`${canvas}\``).join(', ')}.`
    : ownCanvasOnly
      ? 'No family canvas: every entry carries `canvas: "own"`.'
      : `Family standard: ${standardText(standard)}.`;
  lines.push(`${entries.length} file(s) in \`${family.name}/\`. ${canvasLine}`, '');
  if (!entries.length) {
    lines.push('No entries in this family yet.', '');
    return lines.join('\n');
  }
  lines.push('| Image | Path | Kind | Size | Status |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const entry of entries) {
    const size = entry.width && entry.height ? `${entry.width}x${entry.height}` : 'unknown';
    lines.push(
      `| <img src="${entry.path}" width="240"> | \`${esc(entry.path)}\` | ${esc(entry.kind)} | ${size} | ${esc(entry.status)} |`,
    );
  }
  lines.push('');
  return lines.join('\n');
}

function regenerateSection(violations, entriesByPath) {
  const lines = ['## Regenerate', ''];
  const rows = [];
  const seen = new Set();
  for (const violation of violations) {
    if (seen.has(violation.path)) continue;
    seen.add(violation.path);
    rows.push(
      `| \`${esc(violation.path)}\` | ${esc(violation.reason)} | ${violation.standard ? `\`${violation.standard}\`` : 'see reason'} |`,
    );
  }
  for (const [path, entry] of entriesByPath) {
    if (entry.status === 'regenerate' && !seen.has(path)) {
      seen.add(path);
      rows.push(`| \`${esc(path)}\` | marked regenerate in the family index | see family standard |`);
    }
  }
  if (!rows.length) {
    lines.push('Nothing to regenerate. `npm run assets:check` is clean.', '');
    return lines.join('\n');
  }
  lines.push(`${rows.length} file(s) to regenerate. This is the work list for the next image generation.`, '');
  lines.push('| Path | Reason | Standard |');
  lines.push('| --- | --- | --- |');
  lines.push(...rows);
  lines.push('');
  return lines.join('\n');
}

// The Cast section: per character, the pose × angle table of one framing, then the
// ten most wanted empty cells. The table counts assets, the wanted list counts
// gaps. `unknown` is a value and a gap at the same time, so it has its own column.
function castCharacterSection(pack) {
  const lines = [];
  lines.push(`### ${pack.character}`, '');
  for (const framing of FRAMINGS) {
    const table = pack.byPoseAngle[framing];
    const filled = pack.cells[framing].filledCells;
    const total = pack.cells[framing].totalCells;
    lines.push(
      `\`${framing}\` — ${filled} of ${total} pose × emotion cells filled, ` +
        `${total - filled} empty (${pack.counts.unframed} asset(s) have no framing and sit in no table).`,
      '',
      `| Pose | ${ANGLES.join(' | ')} | all |`,
      `| --- | ${ANGLES.map(() => '---').join(' | ')} | --- |`,
    );
    const totals = Object.fromEntries(ANGLES.map((angle) => [angle, 0]));
    let grand = 0;
    for (const row of [...Object.keys(table)]) {
      const values = ANGLES.map((angle) => table[row][angle] ?? 0);
      const rowTotal = values.reduce((sum, value) => sum + value, 0);
      ANGLES.forEach((angle, index) => {
        totals[angle] += values[index];
      });
      grand += rowTotal;
      lines.push(`| ${row} | ${values.join(' | ')} | ${rowTotal} |`);
    }
    lines.push(
      `| **total** | ${ANGLES.map((angle) => `**${totals[angle]}**`).join(' | ')} | **${grand}** |`,
      '',
    );
  }
  lines.push('Ten most wanted, in order:', '');
  if (!pack.wanted.length) {
    lines.push('Nothing missing. That would be a first.', '');
  } else {
    pack.wanted.forEach((cell, index) => {
      lines.push(
        `${index + 1}. \`${cell.framing}\` / \`${cell.pose}\` / \`${cell.emotion}\` / \`${cell.angle}\` ` +
          `— weight ${cell.score}`,
      );
    });
    lines.push('');
  }
  return lines.join('\n');
}

export function castSection(entries) {
  const lines = ['## Cast', ''];
  const packs = CHARACTERS.map((character) => castForCharacter(character, entries));
  const counted = packs.reduce((sum, pack) => sum + pack.counts.assets, 0);
  const filledSlots = packs.reduce((sum, pack) => sum + pack.counts.filledSlots, 0);
  const totalSlots = packs.reduce((sum, pack) => sum + pack.counts.totalSlots, 0);
  lines.push(
    `The cast matrix is 8 poses × 10 emotions × 5 angles × 2 framings: 80 pose × emotion cells per framing, ` +
      `400 pose × emotion × angle slots per character per framing. A slot is filled only when a cutout exists ` +
      `with exactly that pose, emotion and angle. ${counted} cutout entr(ies) are counted here, ` +
      `${filledSlots} of ${totalSlots} slots are filled.`,
    '',
    'A name proves only what it says. `unknown` is therefore a value, and it is a gap: an asset in the `unknown` column does not fill `front`.',
    '',
    'Order of the wanted lists: weight = pose usage × emotion priority × angle priority × framing priority, all fixed ranks in `scripts/lib/matrix.mjs`. A common pose with no `front` view beats an exotic combination, and `front` beats `three-quarter` beats `profile` beats `back`.',
    '',
  );
  if (!counted) {
    lines.push('No cutout entry carries a character yet.', '');
    return lines.join('\n');
  }
  for (const pack of packs) lines.push(castCharacterSection(pack));
  return `${lines.join('\n').trimEnd()}\n`;
}

export function buildGallery(root) {
  const templatePath = join(root, 'scripts', 'gallery-template.md');
  if (!existsSync(templatePath)) throw new Error(`missing template: ${templatePath}`);
  const template = readFileSync(templatePath, 'utf8');
  const result = audit(root);

  const sections = [];
  const entriesByPath = new Map();
  for (const family of result.families) {
    const sizes = family.entries
      .map((entry) => ({ width: entry.width, height: entry.height }))
      .filter((size) => size.width && size.height);
    for (const entry of family.entries) entriesByPath.set(entry.path, entry);
    sections.push(familySection(family, familyStandard(sizes)));
  }

  const cutouts = result.families.find((family) => family.name === CUTOUT_FAMILY);
  const cast = castSection(cutouts?.entries ?? []);

  return template
    .replace('{{FAMILIES}}', sections.join('\n').trimEnd())
    .replace('{{CAST}}', cast.trimEnd())
    .replace('{{REGENERATE}}', regenerateSection(result.violations, entriesByPath).trimEnd())
    .replace(/\n{3,}/g, '\n\n');
}

function main() {
  const root = resolve(process.argv[2] ?? process.cwd());
  const markdown = buildGallery(root);
  writeFileSync(join(root, 'README.md'), `${markdown.trimEnd()}\n`);
  console.log('README.md rebuilt from the indexes');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
