// Rebuilds README.md from the family indexes and the files on disk.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { audit, familyStandard } from './check.mjs';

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
  lines.push(
    `${entries.length} file(s) in \`${family.name}/\`. Family standard: ${standardText(standard)}.`,
    '',
  );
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

  return template
    .replace('{{FAMILIES}}', sections.join('\n').trimEnd())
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
