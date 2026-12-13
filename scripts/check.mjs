// Consistency check for the asset store.
//
// One rule: consistency. Every file is compared with its family. A violation is
// printed as one line, the offender is marked `status: regenerate` in its family
// index, and the process exits 1 so a second run reports the same thing.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectFile } from './lib/image.mjs';
import { alphaCoverage, parsePng } from './lib/png.mjs';
import { CUTOUT_FAMILY, inventoryViolations } from './lib/matrix.mjs';

export const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+)$/;

// Folders that are not asset families. `cast/` holds generated character packs
// built from index/cutouts.json, not assets, so it is not a family. `locks/`
// holds prompt lock files and `docs/` holds text; neither is an asset.
export const NOT_A_FAMILY = new Set(['index', 'licenses', 'inbox', 'scripts', 'node_modules', 'cast', 'locks', 'docs']);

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

// `drop` is the audit's verdict for a file that no contract slot accepts and no
// render can save: the file stays on disk, the index says so, and the composer
// skips it (see compose.mjs). It is not a work order, so a check violation must
// not overwrite it with `regenerate`.
// `prototype` is the status of the `proto` family: a candidate, not a verdict.
// Promoting one means a new file under the real family, not a rename.
export const STATUSES = new Set(['keep', 'regenerate', 'drop', 'prototype']);

// The licences the store allows. LICENSING.md is the prose; this is the gate.
// Images are CC BY 4.0, fonts are SIL OFL 1.1. `internal` was the placeholder of
// the first import and is deliberately not a licence: it tells a reader nothing.
export const LICENSES = new Set(['CC-BY-4.0', 'OFL-1.1']);

// The fx family: overlays a compositor lays over a plate. Every overlay is a
// 1024x1024 RGBA PNG on a transparent background, white only, and its coverage
// (non-transparent pixels over all pixels) must land in its band. The band comes
// from the job spec; the number in the index notes is measured by this check.
export const FX_CANVAS = { width: 1024, height: 1024 };
export const FX_COVERAGE = {
  'rain-fine': [4, 16],
  'rain-heavy': [4, 16],
  'steam-plume': [8, 30],
  'fog-vignette': [12, 40],
  'speed-lines-radial': [5, 20],
  'speed-lines-horizontal': [5, 20],
  'halftone-dots': [10, 35],
  scanlines: [8, 25],
  'dust-motes': [0.5, 5],
  'window-glare': [6, 25],
  sparks: [1, 8],
  'neon-bloom': [10, 45],
};
export const FX_COVERAGE_TOLERANCE = 0.02; // percentage points

export function fxCoverageRange(name) {
  return FX_COVERAGE[name] ?? null;
}

// The extras family: keyed side characters caught on a flat chroma backdrop and
// cropped to their own content box. Every file is RGBA, every corner is empty,
// and the entry must say what the figure is. A role is the one field a reader
// needs to file the cut-out; without it the entry is unusable.
export const EXTRA_KIND = 'extra';

// "coverage 8.42%, tileable no, ..." -> 8.42
export function parseCoverageNote(notes) {
  const match = /coverage\s+(\d+(?:\.\d+)?)\s*%/i.exec(String(notes ?? ''));
  return match ? Number(match[1]) : null;
}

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
    // A family may declare more than one canvas, e.g. a second plate size that
    // real working files use. The list replaces the measured standard for that
    // family; every entry then carries its own `canvas`.
    let canvases = null;
    if (hasIndex) {
      const parsed = JSON.parse(readFileSync(indexFile, 'utf8'));
      entries = Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
      if (!Array.isArray(parsed) && Array.isArray(parsed.canvases) && parsed.canvases.length) {
        canvases = parsed.canvases.map(String);
      }
    }
    const files = existsSync(dir)
      ? readdirSync(dir)
          .filter((file) => statSync(join(dir, file)).isFile())
          .sort()
      : [];
    families.push({ name, dir, indexFile, hasIndex, entries, files, canvases });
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

    const entryPaths = new Map(family.entries.map((entry) => [entry.path, entry]));
    // The family standard is measured from the files that must share a canvas.
    // An entry with `canvas: "own"` is exempt from the size rule by its notes, so
    // it must not set the standard for the others either: otherwise a family of
    // own-canvas sources (references/raws, contact sheets) would fail every file
    // that still uses the old family canvas the moment the newcomers outnumber it.
    const standardSizes = [...measured.entries()]
      .filter(([file]) => entryPaths.get(`${family.name}/${file}`)?.canvas !== 'own')
      .map(([, info]) => info);
    const standard = familyStandard(standardSizes);
    // An entry with `supersededBy` is history: the file stays and the gallery
    // still shows it, but the replacement carries the family rules. Without this
    // a family that changed its canvas could never hold an old generation.
    const superseded = new Set(
      family.entries.filter((entry) => typeof entry.supersededBy === 'string' && entry.supersededBy).map((entry) => entry.path),
    );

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
      // A declared canvas list replaces the measured standard: the entry loop
      // below compares every entry with its own declared canvas instead.
      if (family.canvases) continue;
      if (standard && measurable && !ownCanvas && !superseded.has(rel) && (info.width !== standard.width || info.height !== standard.height)) {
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
      if (!LICENSES.has(entry.license)) {
        add(
          rel,
          `license ${JSON.stringify(entry.license ?? null)} is not allowed; LICENSING.md allows ${[...LICENSES].join(' and ')}`,
        );
      }
      const info = measured.get(file);
      if (!info) continue;
      if (family.canvases) {
        const canvas = typeof entry.canvas === 'string' ? entry.canvas : '';
        const declared = `the canvas list of index/${family.name}.json (${family.canvases.join(', ')})`;
        if (!canvas) {
          add(rel, `entry has no canvas; the family declares ${family.canvases.join(', ')}`);
        } else if (canvas === 'own' || !family.canvases.includes(canvas)) {
          add(rel, `canvas "${canvas}" is not in ${declared}`);
        } else if (Number.isFinite(info.width) && Number.isFinite(info.height) && `${info.width}x${info.height}` !== canvas) {
          add(rel, `measured size ${pretty(info)} does not match its declared canvas ${canvas}`);
        }
      }
      const entryKind = entry.kind ?? kind;
      if (entryKind === 'cutout') {
        // A bust is cropped by the frame: the shoulders run off the bottom edge, so
        // its lower corners are painted on purpose. `cornerRule: "bleed"` says so
        // in the entry, and the corner test skips that file only. A full figure has
        // no reason to touch a corner and keeps the rule.
        const bleeds = entry.cornerRule === 'bleed';
        if (info.format !== 'png') {
          add(rel, `cutout is a ${info.format}, not a PNG`);
        } else if (!info.hasAlpha) {
          add(rel, 'cutout has no alpha channel');
        } else if (!bleeds && !info.alpha.cornersTransparent) {
          add(rel, 'cutout corners are not transparent');
        }
      }
      if (family.name === CUTOUT_FAMILY) {
        // Additive rule: a cutout entry must carry the cast inventory, and every
        // inventory value must come from the matrix lists. `unknown` is allowed
        // there and is a gap, not a violation.
        for (const reason of inventoryViolations(entry)) add(rel, reason);
      }
      if (entryKind === EXTRA_KIND) {
        if (info.format !== 'png') {
          add(rel, `extra is a ${info.format}, not a PNG`);
        } else if (!info.hasAlpha) {
          add(rel, 'extra has no alpha channel');
        } else if (info.colorType !== 6) {
          add(rel, `extra is not RGBA (PNG colour type ${info.colorType})`);
        } else if (!info.alpha.cornersTransparent) {
          add(rel, 'extra corners are not transparent');
        }
        if (typeof entry.role !== 'string' || entry.role.trim() === '') {
          add(rel, 'extra entry has no role');
        }
      }
      if (entryKind === 'background' && info.format === 'svg' && (info.width === null || info.height === null)) {
        add(rel, 'background SVG has no width/height on the root tag');
      }
      if (entryKind === 'fx' && !superseded.has(rel)) {
        const name = file.replace(/\.[^.]+$/, '');
        if (info.format !== 'png') {
          add(rel, `fx overlay is a ${info.format}, not a PNG`);
          continue;
        }
        let png;
        try {
          png = parsePng(readFileSync(join(family.dir, file)));
        } catch (error) {
          add(rel, `cannot decode fx PNG: ${error.message}`);
          continue;
        }
        if (png.colorType !== 6) add(rel, `fx overlay is not RGBA (PNG colour type ${png.colorType})`);
        if (png.width !== FX_CANVAS.width || png.height !== FX_CANVAS.height) {
          add(rel, `fx overlay is ${pretty(png)}, not ${FX_CANVAS.width}x${FX_CANVAS.height}`);
        }
        if (entry.cornerRule !== 'vignette' && !info.alpha.cornersTransparent) {
          add(rel, 'fx overlay corners are not transparent');
        }
        const range = fxCoverageRange(name);
        const declared = parseCoverageNote(entry.notes);
        if (!range) {
          add(rel, `no coverage band is declared for fx/${name}`);
        } else if (declared === null) {
          add(rel, 'index notes do not declare coverage ("coverage N%")');
        } else {
          const measured = (alphaCoverage(png) ?? 0) * 100;
          if (declared < range[0] || declared > range[1]) {
            add(rel, `declared coverage ${declared}% is outside ${range[0]}-${range[1]}%`);
          }
          if (measured < range[0] || measured > range[1]) {
            add(rel, `measured coverage ${measured.toFixed(2)}% is outside ${range[0]}-${range[1]}%`);
          }
          if (Math.abs(measured - declared) > FX_COVERAGE_TOLERANCE) {
            add(rel, `measured coverage ${measured.toFixed(2)}% does not match the declared ${declared}%`);
          }
        }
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
      if (offending.has(entry.path) && entry.status === 'keep') {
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
