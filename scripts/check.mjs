// Consistency check for the asset store.
//
// One rule: consistency. Every file is compared with its family. A violation is
// printed as one line, the offender is marked `status: regenerate` in its family
// index, and the process exits 1 so a second run reports the same thing.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectFile } from './lib/image.mjs';

export const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+)$/;

// Folders that are not asset families.
export const NOT_A_FAMILY = new Set(['index', 'licenses', 'inbox', 'scripts', 'node_modules']);

const DEFAULT_KIND = {
  cutouts: 'cutout',
  cast: 'cutout',
  backgrounds: 'background',
  props: 'prop',
  fx: 'fx',
  palettes: 'palette',
  fonts: 'font',
  references: 'reference',
};

export const STATUSES = new Set(['keep', 'regenerate']);

export function kindForFamily(family) {
  return DEFAULT_KIND[family] ?? family.replace(/s$/, '');
}

export function sortEntries(entries) {
  return [...entries].sort((a, b) => {
    const kind = String(a.kind).localeCompare(String(b.kind));
    if (kind !== 0) return kind;
    return String(a.path).localeCompare(String(b.path));
  });
}

// The family standard is the most common (width,height) in the family.
// It is measured, never invented. When one canvas covers at least half of the
// family it is the standard; when every size is different (or the most common
// one is a rare outlier, as when a single file is duplicated) the family has no
// standard yet and the size rule cannot be applied to it.
export function familyStandard(sizes) {
  const valid = sizes.filter((size) => Number.isFinite(size.width) && Number.isFinite(size.height));
  const counts = new Map();
  for (const size of valid) {
    const key = `${size.width}x${size.height}`;
    const seen = counts.get(key);
    counts.set(key, seen ? { ...seen, count: seen.count + 1 } : { width: size.width, height: size.height, count: 1 });
  }
  let best = null;
  for (const value of counts.values()) {
    if (!best || value.count > best.count) best = value;
  }
  if (!best || best.count < 2) return null;
  if (best.count * 2 < valid.length) return null;
  return { ...best, key: `${best.width}x${best.height}`, distinct: counts.size, total: valid.length };
}

export function loadFamilies(root) {
  const indexDir = join(root, 'index');
  const names = new Set();
  if (existsSync(indexDir)) {
    for (const file of readdirSync(indexDir).sort()) {
      if (!file.endsWith('.json')) continue;
      if (file === 'assets.json') continue;
      names.add(basename(file, '.json'));
    }
  }
  for (const entry of readdirSync(root).sort()) {
    if (NOT_A_FAMILY.has(entry) || entry.startsWith('.')) continue;
    if (!statSync(join(root, entry)).isDirectory()) continue;
    names.add(entry);
  }

  const families = [];
  for (const name of [...names].sort()) {
    const dir = join(root, name);
    const indexFile = join(indexDir, `${name}.json`);
    const hasIndex = existsSync(indexFile);
    let entries = [];
    if (hasIndex) {
      const parsed = JSON.parse(readFileSync(indexFile, 'utf8'));
      entries = Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
    }
    const files = existsSync(dir)
      ? readdirSync(dir)
          .filter((file) => statSync(join(dir, file)).isFile())
          .sort()
      : [];
    families.push({ name, dir, indexFile, hasIndex, entries, files });
  }
  return families;
}

function pretty(value) {
  return value === null || value === undefined ? 'unreadable' : `${value.width}x${value.height}`;
}

// Reads the store and returns every violation. Writes nothing.
export function audit(root) {
  const families = loadFamilies(root);
  const violations = [];
  const add = (path, reason, standard = null) => violations.push({ path, reason, standard });
  const hashes = new Map();
  let fileCount = 0;

  for (const family of families) {
    const kind = kindForFamily(family.name);
    const measured = new Map();
    for (const file of family.files) {
      const rel = `${family.name}/${file}`;
      fileCount += 1;
      if (!NAME_PATTERN.test(file)) {
        add(rel, `name "${file}" does not match ^[a-z0-9]+(-[a-z0-9]+)*(\\.[a-z0-9]+)$`);
      }
      let info;
      try {
        info = inspectFile(join(family.dir, file));
      } catch (error) {
        add(rel, `cannot read file: ${error.message}`);
        continue;
      }
      measured.set(file, info);
      const previous = hashes.get(info.sha256);
      if (previous) {
        add(rel, `sha256 ${info.sha256.slice(0, 12)} is also ${previous}`);
      } else {
        hashes.set(info.sha256, rel);
      }
      if (!family.hasIndex) add(rel, `no index entry: index/${family.name}.json does not exist`);
    }

    const standard = familyStandard([...measured.values()]);
    const entryPaths = new Map(family.entries.map((entry) => [entry.path, entry]));

    for (const [file, info] of measured) {
      const rel = `${family.name}/${file}`;
      if (family.hasIndex && !entryPaths.has(rel)) add(rel, 'file has no entry in its family index');
      // A file with no measurable pixel size (a font, or a JSON provenance copy
      // kept in its family) has no canvas to compare with the family standard.
      const measurable = Number.isFinite(info.width) && Number.isFinite(info.height);
      // An entry may carry `canvas: "own"` when its file cannot share the family
      // canvas by nature, e.g. a contact sheet that montages sheets of that canvas.
      // The reason goes in the entry notes; the size rule skips that file only.
      const ownCanvas = entryPaths.get(rel)?.canvas === 'own';
      if (standard && measurable && !ownCanvas && (info.width !== standard.width || info.height !== standard.height)) {
        add(rel, `size ${pretty(info)} differs from the family standard ${standard.key}`, standard.key);
      }
    }

    for (const entry of family.entries) {
      const file = entry.path ? entry.path.split('/').pop() : '';
      const rel = entry.path ?? `${family.name}/${file}`;
      if (!entry.path) {
        add(rel, 'entry has no path');
        continue;
      }
      if (!family.files.includes(file) || entry.path.split('/')[0] !== family.name) {
        add(rel, `index entry points to a missing file`);
        continue;
      }
      const info = measured.get(file);
      if (!info) continue;
      const entryKind = entry.kind ?? kind;
      if (entryKind === 'cutout') {
        if (info.format !== 'png') {
          add(rel, `cutout is a ${info.format}, not a PNG`);
        } else if (!info.hasAlpha) {
          add(rel, 'cutout has no alpha channel');
        } else if (!info.alpha.cornersTransparent) {
          add(rel, 'cutout corners are not transparent');
        }
      }
      if (entryKind === 'background' && info.format === 'svg' && (info.width === null || info.height === null)) {
        add(rel, 'background SVG has no width/height on the root tag');
      }
    }
  }

  return { families, violations, fileCount };
}

// Marks every offending entry `regenerate` and rewrites the family index.
export function markRegenerate(root, result) {
  const offending = new Set(result.violations.map((violation) => violation.path));
  const changed = [];
  for (const family of result.families) {
    if (!family.hasIndex || !family.entries.length) continue;
    let dirty = false;
    for (const entry of family.entries) {
      if (offending.has(entry.path) && entry.status !== 'regenerate') {
        entry.status = 'regenerate';
        dirty = true;
        changed.push(entry.path);
      }
    }
    if (dirty) {
      writeFileSync(family.indexFile, `${JSON.stringify(sortEntries(family.entries), null, 2)}\n`);
    }
  }
  return changed.sort();
}

function main() {
  const root = resolve(process.argv[2] ?? process.cwd());
  const result = audit(root);
  for (const violation of result.violations) {
    console.log(`violation ${violation.path}: ${violation.reason}`);
  }
  const changed = markRegenerate(root, result);
  for (const path of changed) {
    console.log(`marked regenerate ${path}`);
  }
  const families = result.families.length;
  console.log(
    `${result.violations.length} violation(s) in ${result.fileCount} file(s), ${families} family(ies)`,
  );
  process.exit(result.violations.length > 0 ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
